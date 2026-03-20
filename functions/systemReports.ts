import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

function ym(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}

let __CACHE = globalThis.__SYSTEM_REPORTS_CACHE || { data: null, ts: 0 };
globalThis.__SYSTEM_REPORTS_CACHE = __CACHE;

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

    const FOUNDER_EMAIL = 'algeneral.n.s@gmail.com';
    if (user.role !== 'admin' || user.email !== FOUNDER_EMAIL) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Serve cached for 120s to reduce load
    if (__CACHE.data && (Date.now() - __CACHE.ts < 120000)) {
      return Response.json(__CACHE.data);
    }

    // Pull recent slices to stay efficient
    const [companies, users, invoices, payments, contracts, quotes, emails, syncs] = await Promise.all([
      base44.asServiceRole.entities.Company.list('-created_date', 200),
      base44.asServiceRole.entities.User.list('-created_date', 200),
      base44.asServiceRole.entities.Invoice.list('-created_date', 200),
      base44.asServiceRole.entities.Payment.list('-created_date', 200),
      base44.asServiceRole.entities.Contract.list('-created_date', 200),
      base44.asServiceRole.entities.Quote?.list ? base44.asServiceRole.entities.Quote.list('-created_date', 200) : Promise.resolve([]),
      base44.asServiceRole.entities.EmailLog?.list ? base44.asServiceRole.entities.EmailLog.list('-created_date', 200) : Promise.resolve([]),
      base44.asServiceRole.entities.SyncLog?.list ? base44.asServiceRole.entities.SyncLog.list('-created_date', 200) : Promise.resolve([]),
    ]);

    const totals = {
      companies: companies.length,
      users: users.length,
      invoices: invoices.length,
      payments: payments.length,
      contracts: contracts.length,
      quotes: quotes.length,
      emails: emails.length,
      syncs: syncs.length,
    };

    // Finance summary from recent payments
    const completed = payments.filter(p => (p.status || '').toLowerCase() === 'مكتملة' || (p.status || '').toLowerCase() === 'completed');
    const sumPayments = completed.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    // Invoice status buckets (Arabic + English fallbacks)
    const norm = (s) => (s || '').toLowerCase();
    const invOverdue = invoices.filter(i => ['متأخرة','overdue'].includes(norm(i.status))).length;
    const invSent = invoices.filter(i => ['مرسلة','sent'].includes(norm(i.status))).length;
    const invPaid = invoices.filter(i => ['مدفوعة','paid'].includes(norm(i.status))).length;

    // Monthly trend (last 6 months)
    const now = new Date();
    const months = [];
    for (let back = 5; back >= 0; back--) {
      const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
    }
    const countByMonth = (arr) => months.map(m => arr.filter(x => ym(x.created_date) === m).length);

    const trend = {
      months,
      invoices: countByMonth(invoices),
      payments: countByMonth(payments),
    };

    const payload = {
      generatedAt: new Date().toISOString(),
      totals,
      finance: { sumPayments, countPayments: completed.length, currency: 'AED' },
      invoices: { overdue: invOverdue, sent: invSent, paid: invPaid },
      trend,
    };
    __CACHE.data = payload;
    __CACHE.ts = Date.now();
    return Response.json(payload);
  } catch (err) {
    return Response.json({ error: String(err?.message || err) }, { status: 500 });
  }
});