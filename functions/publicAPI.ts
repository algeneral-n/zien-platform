import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const apiKey = req.headers.get('X-API-Key');
    
    if (!apiKey) {
      return Response.json({ error: 'API Key required' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    
    // Verify API Key
    const keys = await base44.asServiceRole.entities.APIKey.filter({ key: apiKey, is_active: true });
    if (keys.length === 0) {
      return Response.json({ error: 'Invalid API Key' }, { status: 403 });
    }
    
    const keyData = keys[0];
    
    // Check rate limit
    if (keyData.usage_count >= keyData.rate_limit) {
      return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }
    
    // Update usage
    await base44.asServiceRole.entities.APIKey.update(keyData.id, {
      usage_count: keyData.usage_count + 1,
      last_used: new Date().toISOString()
    });
    
    const path = url.pathname.split('/').filter(Boolean);
    const method = req.method;
    
    // Route API requests
    if (path[0] === 'tasks') {
      if (method === 'GET') {
        const tasks = await base44.asServiceRole.entities.Task.filter({ company_id: keyData.company_id });
        return Response.json({ success: true, data: tasks });
      } else if (method === 'POST') {
        const body = await req.json();
        const task = await base44.asServiceRole.entities.Task.create({
          ...body,
          company_id: keyData.company_id
        });
        return Response.json({ success: true, data: task });
      }
    } else if (path[0] === 'invoices') {
      if (method === 'GET') {
        const invoices = await base44.asServiceRole.entities.Invoice.filter({ company_id: keyData.company_id });
        return Response.json({ success: true, data: invoices });
      } else if (method === 'POST') {
        const body = await req.json();
        const invoice = await base44.asServiceRole.entities.Invoice.create({
          ...body,
          company_id: keyData.company_id
        });
        return Response.json({ success: true, data: invoice });
      }
    } else if (path[0] === 'crm') {
      if (method === 'GET') {
        const contacts = await base44.asServiceRole.entities.CRMContact.filter({ company_id: keyData.company_id });
        return Response.json({ success: true, data: contacts });
      }
    }
    
    return Response.json({ error: 'Invalid endpoint' }, { status: 404 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});