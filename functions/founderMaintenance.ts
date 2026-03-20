import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey === API_KEY) {
      user = { id: "flutter-user", email: "algeneral.n.s@gmail.com", role: "admin" };
    } else {
      try { user = await base44.auth.me(); } catch(e) { /* ignore */ }
    }
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Admin-only + Founder email lock
    const FOUNDER_EMAIL = 'algeneral.n.s@gmail.com';
    if (user.role !== 'admin' || user.email !== FOUNDER_EMAIL) {
      return Response.json({ error: 'Forbidden: Founder access only' }, { status: 403 });
    }

    const { action } = await req.json().catch(() => ({ action: null }));
    if (!action) return Response.json({ error: 'Missing action' }, { status: 400 });

    if (action === 'deactivateExpiredTrials') {
      const now = new Date().toISOString().slice(0, 10); // yyyy-mm-dd
      const companies = await base44.asServiceRole.entities.Company.list('-updated_date', 500);
      let expiredTrials = 0;
      let expiredSubs = 0;
      for (const c of companies) {
        const trialEnd = c.trial_end_date || null;
        const subEnd = c.subscription_end_date || null;
        if (c.subscription_status === 'trial' && trialEnd && trialEnd < now) {
          await base44.asServiceRole.entities.Company.update(c.id, { subscription_status: 'expired' });
          expiredTrials++;
        }
        if (c.subscription_status === 'active' && subEnd && subEnd < now) {
          await base44.asServiceRole.entities.Company.update(c.id, { subscription_status: 'expired' });
          expiredSubs++;
        }
      }
      return Response.json({ success: true, action, expiredTrials, expiredSubs });
    }

    if (action === 'cleanupLogs') {
      const cutoffRare = Date.now() - 30 * 24 * 60 * 60 * 1000; // 30d
      const cutoffEmail = Date.now() - 60 * 24 * 60 * 60 * 1000; // 60d
      const rareLogs = await base44.asServiceRole.entities.RARELog.list('-created_date', 1000);
      const emailLogs = await base44.asServiceRole.entities.EmailLog.list('-created_date', 1000);
      let removedRare = 0, removedEmail = 0;

      const toDate = (d) => (d ? new Date(d).getTime() : 0);
      for (const r of rareLogs) {
        if (toDate(r.created_date) && toDate(r.created_date) < cutoffRare) {
          await base44.asServiceRole.entities.RARELog.delete(r.id);
          removedRare++;
        }
      }
      for (const e of emailLogs) {
        if (toDate(e.created_date) && toDate(e.created_date) < cutoffEmail) {
          await base44.asServiceRole.entities.EmailLog.delete(e.id);
          removedEmail++;
        }
      }
      return Response.json({ success: true, action, removedRare, removedEmail });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: String(err?.message || err) }, { status: 500 });
  }
});