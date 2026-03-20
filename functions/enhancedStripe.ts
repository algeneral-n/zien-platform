import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Stripe from 'npm:stripe@14.14.0';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY"), {
  apiVersion: '2023-10-16',
});

const WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle Stripe Webhooks
    if (path.includes('/webhook') || req.method === 'POST' && req.headers.get('stripe-signature')) {
      return await handleWebhook(req, base44);
    }

    // Regular API calls require authentication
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

    const body = await req.json();
    const { action } = body;

    switch (action) {
      case 'create_checkout_session':
        return await createCheckoutSession(body, user, base44);
      
      case 'create_payment_intent':
        return await createPaymentIntent(body, user, base44);
      
      case 'create_subscription':
        return await createSubscription(body, user, base44);
      
      case 'cancel_subscription':
        return await cancelSubscription(body, user, base44);
      
      case 'update_subscription':
        return await updateSubscription(body, user, base44);
      
      case 'get_customer':
        return await getCustomer(body, user);
      
      case 'list_subscriptions':
        return await listSubscriptions(user);
      
      case 'create_portal_session':
        return await createPortalSession(body, user);
      
      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }

  } catch (error) {
    console.error('Stripe error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});

// Create Checkout Session (Recommended for web payments)
async function createCheckoutSession(body, user, base44) {
  const { planId, successUrl, cancelUrl, billingCycle = 'monthly' } = body;

  // Get or create customer
  const customer = await getOrCreateCustomer(user);

  // Map plan IDs to Stripe price IDs (you need to create these in Stripe Dashboard)
  const priceMap = {
    'starter_monthly': 'price_starter_monthly',
    'starter_yearly': 'price_starter_yearly',
    'business_monthly': 'price_business_monthly',
    'business_yearly': 'price_business_yearly',
    'professional_monthly': 'price_professional_monthly',
    'professional_yearly': 'price_professional_yearly',
  };

  const priceId = priceMap[`${planId}_${billingCycle}`];

  if (!priceId) {
    return Response.json({ error: 'Invalid plan' }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ['card'],
    line_items: [{
      price: priceId,
      quantity: 1,
    }],
    mode: 'subscription',
    success_url: successUrl || `${url.origin}/Dashboard?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl || `${url.origin}/Subscriptions`,
    metadata: {
      user_email: user.email,
      plan_id: planId,
      billing_cycle: billingCycle
    }
  });

  return Response.json({ 
    success: true, 
    sessionId: session.id,
    url: session.url 
  });
}

// Create Payment Intent (For custom payment flows)
async function createPaymentIntent(body, user, base44) {
  const { amount, currency = 'aed', planId, metadata = {} } = body;

  const customer = await getOrCreateCustomer(user);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: currency.toLowerCase(),
    customer: customer.id,
    automatic_payment_methods: { enabled: true },
    metadata: {
      user_email: user.email,
      plan_id: planId,
      ...metadata
    }
  });

  return Response.json({ 
    success: true, 
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  });
}

// Create Subscription
async function createSubscription(body, user, base44) {
  const { planId, billingCycle = 'monthly', trialDays = 0 } = body;

  const customer = await getOrCreateCustomer(user);

  const priceMap = {
    'starter_monthly': 'price_starter_monthly',
    'starter_yearly': 'price_starter_yearly',
    'business_monthly': 'price_business_monthly',
    'business_yearly': 'price_business_yearly',
    'professional_monthly': 'price_professional_monthly',
    'professional_yearly': 'price_professional_yearly',
  };

  const priceId = priceMap[`${planId}_${billingCycle}`];

  const subscriptionData = {
    customer: customer.id,
    items: [{ price: priceId }],
    metadata: {
      user_email: user.email,
      plan_id: planId
    }
  };

  if (trialDays > 0) {
    subscriptionData.trial_period_days = trialDays;
  }

  const subscription = await stripe.subscriptions.create(subscriptionData);

  // Update company subscription in database
  const companies = await base44.entities.Company.filter({ admin_email: user.email });
  if (companies.length > 0) {
    await base44.entities.Company.update(companies[0].id, {
      subscription_tier: planId,
      subscription_status: 'active',
      subscription_start_date: new Date().toISOString().split('T')[0]
    });
  }

  return Response.json({ 
    success: true, 
    subscriptionId: subscription.id,
    status: subscription.status
  });
}

// Cancel Subscription
async function cancelSubscription(body, user, base44) {
  const { subscriptionId, immediately = false } = body;

  const subscription = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: !immediately
  });

  if (immediately) {
    await stripe.subscriptions.cancel(subscriptionId);
  }

  // Update database
  const companies = await base44.entities.Company.filter({ admin_email: user.email });
  if (companies.length > 0) {
    await base44.entities.Company.update(companies[0].id, {
      subscription_status: immediately ? 'cancelled' : 'cancelling'
    });
  }

  return Response.json({ 
    success: true, 
    message: immediately ? 'Subscription cancelled' : 'Subscription will cancel at period end'
  });
}

// Update Subscription
async function updateSubscription(body, user, base44) {
  const { subscriptionId, newPlanId, billingCycle } = body;

  const priceMap = {
    'starter_monthly': 'price_starter_monthly',
    'starter_yearly': 'price_starter_yearly',
    'business_monthly': 'price_business_monthly',
    'business_yearly': 'price_business_yearly',
    'professional_monthly': 'price_professional_monthly',
    'professional_yearly': 'price_professional_yearly',
  };

  const newPriceId = priceMap[`${newPlanId}_${billingCycle}`];

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  
  const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
    items: [{
      id: subscription.items.data[0].id,
      price: newPriceId,
    }],
    proration_behavior: 'always_invoice',
  });

  return Response.json({ 
    success: true, 
    subscriptionId: updatedSubscription.id 
  });
}

// Get Customer
async function getCustomer(body, user) {
  const customer = await getOrCreateCustomer(user);
  
  return Response.json({ 
    success: true, 
    customer: {
      id: customer.id,
      email: customer.email,
      name: customer.name
    }
  });
}

// List Subscriptions
async function listSubscriptions(user) {
  const customers = await stripe.customers.list({ 
    email: user.email, 
    limit: 1 
  });

  if (customers.data.length === 0) {
    return Response.json({ success: true, subscriptions: [] });
  }

  const subscriptions = await stripe.subscriptions.list({
    customer: customers.data[0].id,
    status: 'all'
  });

  return Response.json({ 
    success: true, 
    subscriptions: subscriptions.data 
  });
}

// Create Customer Portal Session
async function createPortalSession(body, user) {
  const { returnUrl } = body;
  const customer = await getOrCreateCustomer(user);

  const session = await stripe.billingPortal.sessions.create({
    customer: customer.id,
    return_url: returnUrl || `${new URL(req.url).origin}/Settings`,
  });

  return Response.json({ 
    success: true, 
    url: session.url 
  });
}

// Helper: Get or Create Customer
async function getOrCreateCustomer(user) {
  const customers = await stripe.customers.list({ 
    email: user.email, 
    limit: 1 
  });

  if (customers.data.length > 0) {
    return customers.data[0];
  }

  return await stripe.customers.create({
    email: user.email,
    name: user.full_name,
    metadata: {
      user_id: user.id
    }
  });
}

// Webhook Handler
async function handleWebhook(req, base44) {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Handle different event types
  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object, base44);
      break;

    case 'customer.subscription.created':
    case 'customer.subscription.updated':
      await handleSubscriptionUpdate(event.data.object, base44);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object, base44);
      break;

    case 'invoice.paid':
      await handleInvoicePaid(event.data.object, base44);
      break;

    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object, base44);
      break;

    case 'payment_intent.succeeded':
      await handlePaymentSucceeded(event.data.object, base44);
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return Response.json({ received: true });
}

async function handleCheckoutCompleted(session, base44) {
  const userEmail = session.metadata?.user_email;
  const planId = session.metadata?.plan_id;

  if (!userEmail || !planId) return;

  const companies = await base44.asServiceRole.entities.Company.filter({ admin_email: userEmail });
  
  if (companies.length > 0) {
    await base44.asServiceRole.entities.Company.update(companies[0].id, {
      subscription_tier: planId,
      subscription_status: 'active',
      subscription_start_date: new Date().toISOString().split('T')[0]
    });

    // Send confirmation email
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: userEmail,
      subject: 'تم تفعيل اشتراكك في ZIEN',
      body: `مرحباً،\n\nتم تفعيل اشتراكك في خطة ${planId} بنجاح.\n\nشكراً لاختيارك ZIEN!`
    });
  }
}

async function handleSubscriptionUpdate(subscription, base44) {
  const customer = await stripe.customers.retrieve(subscription.customer);
  
  const companies = await base44.asServiceRole.entities.Company.filter({ 
    admin_email: customer.email 
  });

  if (companies.length > 0) {
    await base44.asServiceRole.entities.Company.update(companies[0].id, {
      subscription_status: subscription.status,
      subscription_end_date: new Date(subscription.current_period_end * 1000).toISOString().split('T')[0]
    });
  }
}

async function handleSubscriptionDeleted(subscription, base44) {
  const customer = await stripe.customers.retrieve(subscription.customer);
  
  const companies = await base44.asServiceRole.entities.Company.filter({ 
    admin_email: customer.email 
  });

  if (companies.length > 0) {
    await base44.asServiceRole.entities.Company.update(companies[0].id, {
      subscription_tier: 'free',
      subscription_status: 'cancelled'
    });
  }
}

async function handleInvoicePaid(invoice, base44) {
  const customer = await stripe.customers.retrieve(invoice.customer);
  
  // Log successful payment
  await base44.asServiceRole.integrations.Core.SendEmail({
    to: customer.email,
    subject: 'تأكيد استلام الدفعة',
    body: `تم استلام دفعتك بمبلغ ${(invoice.amount_paid / 100).toFixed(2)} ${invoice.currency.toUpperCase()} بنجاح.`
  });
}

async function handlePaymentFailed(invoice, base44) {
  const customer = await stripe.customers.retrieve(invoice.customer);
  
  // Notify about failed payment
  await base44.asServiceRole.integrations.Core.SendEmail({
    to: customer.email,
    subject: 'فشلت عملية الدفع',
    body: 'للأسف، فشلت عملية الدفع. يرجى تحديث معلومات الدفع الخاصة بك.'
  });
}

async function handlePaymentSucceeded(paymentIntent, base44) {
  console.log('Payment succeeded:', paymentIntent.id);
  // Additional success handling if needed
}