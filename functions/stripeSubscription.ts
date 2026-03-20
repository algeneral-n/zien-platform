import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.14.0';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey === API_KEY) {
      user = { id: "flutter-user", email: "api@rare4n.app" };
    } else {
      try { user = await base44.auth.me(); } catch(e) { /* ignore */ }
    }

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, planId, amount, customerEmail, cardData } = await req.json();

    if (action === 'create_payment') {
      // Create or get customer
      let customer;
      const customers = await stripe.customers.list({ email: customerEmail, limit: 1 });
      
      if (customers.data.length > 0) {
        customer = customers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: customerEmail,
          name: user.full_name
        });
      }

      // Create payment method
      const paymentMethod = await stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: cardData.number,
          exp_month: parseInt(cardData.exp_month),
          exp_year: parseInt(cardData.exp_year),
          cvc: cardData.cvc
        }
      });

      // Attach to customer
      await stripe.paymentMethods.attach(paymentMethod.id, { customer: customer.id });

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: 'usd',
        customer: customer.id,
        payment_method: paymentMethod.id,
        confirm: true,
        automatic_payment_methods: { enabled: true, allow_redirects: 'never' },
        metadata: { plan_id: planId }
      });

      if (paymentIntent.status === 'succeeded') {
        // Update subscription in database
        const companies = await base44.entities.Company.filter({ admin_email: user.email });
        
        if (companies.length > 0) {
          const company = companies[0];
          
          await base44.asServiceRole.entities.TenantSubscription.create({
            tenant_id: company.id,
            current_plan: planId,
            stripe_customer_id: customer.id,
            auto_renew: true,
            next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          });

          await base44.entities.Company.update(company.id, {
            subscription_tier: planId,
            subscription_status: 'active'
          });
        }

        return Response.json({ 
          success: true, 
          paymentIntentId: paymentIntent.id 
        });
      } else {
        return Response.json({ 
          success: false, 
          error: 'Payment failed' 
        }, { status: 400 });
      }
    }

    if (action === 'create_subscription') {
      // Create recurring subscription
      const subscription = await stripe.subscriptions.create({
        customer: customerEmail,
        items: [{ price: planId }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent']
      });

      return Response.json({ 
        success: true, 
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice.payment_intent.client_secret
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('Stripe error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});