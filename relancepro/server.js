const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');
const { REMINDER_STEPS, reminderTemplate, onboardingWelcome, send } = require('./emails');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_URL = process.env.APP_URL || `http://localhost:${PORT}`;
const TRIAL_DAYS = 7;

const stripe = process.env.STRIPE_SECRET_KEY ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null;
const STRIPE_PRICES = { starter: process.env.STRIPE_PRICE_STARTER, pro: process.env.STRIPE_PRICE_PRO };

// --- Stripe webhook needs the raw body, register it before express.json() ---
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!stripe) return res.status(501).send('Stripe non configuré');
  let event;
  try {
    event = process.env.STRIPE_WEBHOOK_SECRET
      ? stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET)
      : JSON.parse(req.body);
  } catch (err) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const s = event.data.object;
    db.prepare(`UPDATE users SET plan = ?, stripe_customer_id = ?, stripe_subscription_id = ? WHERE id = ?`)
      .run(s.metadata.plan, s.customer, s.subscription, Number(s.metadata.user_id));
  } else if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object;
    db.prepare(`UPDATE users SET plan = 'canceled' WHERE stripe_subscription_id = ?`).run(sub.id);
  }
  res.json({ received: true });
});

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 24 * 3600 * 1000, sameSite: 'lax' },
}));
app.use(express.static(path.join(__dirname, 'public')));

// --- Helpers ----------------------------------------------------------------
function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Non connecté' });
  req.user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId);
  if (!req.user) return res.status(401).json({ error: 'Non connecté' });
  next();
}

function subscriptionActive(user) {
  if (user.plan === 'starter' || user.plan === 'pro') return true;
  return user.plan === 'trial' && new Date(user.trial_ends_at) > new Date();
}

function requireActive(req, res, next) {
  if (!subscriptionActive(req.user)) {
    return res.status(402).json({ error: 'Essai terminé — passez à un plan payant pour continuer.' });
  }
  next();
}

function publicUser(u) {
  return {
    id: u.id, email: u.email, company: u.company, first_name: u.first_name,
    plan: u.plan, trial_ends_at: u.trial_ends_at, active: subscriptionActive(u),
  };
}

// --- Auth -------------------------------------------------------------------
app.post('/api/register', async (req, res) => {
  const { email, password, company = '', first_name = '' } = req.body || {};
  if (!email || !password || password.length < 8) {
    return res.status(400).json({ error: 'Email et mot de passe (8 caractères minimum) requis.' });
  }
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase())) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
  }
  const trialEnds = new Date(Date.now() + TRIAL_DAYS * 24 * 3600 * 1000).toISOString();
  const info = db.prepare(
    'INSERT INTO users (email, password_hash, company, first_name, trial_ends_at) VALUES (?, ?, ?, ?, ?)'
  ).run(email.toLowerCase(), bcrypt.hashSync(password, 10), company, first_name, trialEnds);
  req.session.userId = info.lastInsertRowid;

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const welcome = onboardingWelcome(user);
  send({ userId: user.id, kind: 'onboarding_welcome', to: user.email, ...welcome }).catch(() => {});
  res.json({ user: publicUser(user) });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = email && db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }
  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get('/api/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// --- Clients ----------------------------------------------------------------
app.get('/api/clients', requireAuth, (req, res) => {
  res.json(db.prepare('SELECT * FROM clients WHERE user_id = ? ORDER BY name').all(req.user.id));
});

app.post('/api/clients', requireAuth, requireActive, (req, res) => {
  const { name, email, company = '' } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'Nom et email du client requis.' });
  const info = db.prepare('INSERT INTO clients (user_id, name, email, company) VALUES (?, ?, ?, ?)')
    .run(req.user.id, name, email, company);
  res.json(db.prepare('SELECT * FROM clients WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/clients/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM clients WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// --- Invoices ---------------------------------------------------------------
const invoiceListSql = `
  SELECT i.*, c.name AS client_name, c.email AS client_email, c.company AS client_company,
    (SELECT COUNT(*) FROM email_log e WHERE e.invoice_id = i.id) AS reminders_sent,
    CAST(julianday('now') - julianday(i.due_date) AS INTEGER) AS days_overdue
  FROM invoices i JOIN clients c ON c.id = i.client_id
  WHERE i.user_id = ?`;

app.get('/api/invoices', requireAuth, (req, res) => {
  res.json(db.prepare(invoiceListSql + ' ORDER BY i.status ASC, i.due_date ASC').all(req.user.id));
});

app.post('/api/invoices', requireAuth, requireActive, (req, res) => {
  const { client_id, number, amount, due_date } = req.body || {};
  const amountCents = Math.round(Number(amount) * 100);
  if (!client_id || !number || !amountCents || amountCents <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(due_date || '')) {
    return res.status(400).json({ error: 'Client, numéro, montant et date d\'échéance (AAAA-MM-JJ) requis.' });
  }
  const client = db.prepare('SELECT id FROM clients WHERE id = ? AND user_id = ?').get(client_id, req.user.id);
  if (!client) return res.status(404).json({ error: 'Client introuvable.' });
  const info = db.prepare(
    'INSERT INTO invoices (user_id, client_id, number, amount_cents, due_date) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, client_id, number, amountCents, due_date);
  res.json(db.prepare(invoiceListSql + ' AND i.id = ?').get(req.user.id, info.lastInsertRowid));
});

app.post('/api/invoices/:id/paid', requireAuth, (req, res) => {
  db.prepare(`UPDATE invoices SET status = 'paid', paid_at = datetime('now') WHERE id = ? AND user_id = ?`)
    .run(req.params.id, req.user.id);
  res.json({ ok: true });
});

app.post('/api/invoices/:id/pause', requireAuth, (req, res) => {
  db.prepare('UPDATE invoices SET reminders_paused = 1 - reminders_paused WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  res.json({ ok: true });
});

app.delete('/api/invoices/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM invoices WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// Relance manuelle en 1 clic (utilise le template de l'étape en cours)
app.post('/api/invoices/:id/send-reminder', requireAuth, requireActive, async (req, res) => {
  const inv = db.prepare(invoiceListSql + ' AND i.id = ?').get(req.user.id, req.params.id);
  if (!inv) return res.status(404).json({ error: 'Facture introuvable.' });
  if (inv.status === 'paid') return res.status(400).json({ error: 'Cette facture est déjà payée.' });

  const step = Math.min(3, Math.max(1, [...REMINDER_STEPS].reverse().find(s => inv.days_overdue >= s.daysOverdue)?.step || 1));
  const client = { name: inv.client_name, email: inv.client_email };
  const tpl = reminderTemplate(step, inv, client, req.user);
  const delivery = await send({
    userId: req.user.id, invoiceId: inv.id, kind: 'manual',
    to: client.email, replyTo: req.user.email, ...tpl,
  });
  res.json({ ok: true, delivery, step });
});

// --- Dashboard & activité -----------------------------------------------------
app.get('/api/dashboard', requireAuth, (req, res) => {
  const row = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN status = 'unpaid' THEN amount_cents END), 0) AS outstanding_cents,
      COALESCE(SUM(CASE WHEN status = 'unpaid' AND due_date < date('now') THEN amount_cents END), 0) AS overdue_cents,
      COALESCE(SUM(CASE WHEN status = 'unpaid' AND due_date < date('now') THEN 1 END), 0) AS overdue_count,
      COALESCE(SUM(CASE WHEN status = 'paid' THEN amount_cents END), 0) AS recovered_cents
    FROM invoices WHERE user_id = ?`).get(req.user.id);
  const reminders = db.prepare(
    `SELECT COUNT(*) AS n FROM email_log WHERE user_id = ? AND kind IN ('reminder_1','reminder_2','reminder_3','manual')`
  ).get(req.user.id);
  res.json({ ...row, reminders_sent: reminders.n });
});

app.get('/api/activity', requireAuth, (req, res) => {
  res.json(db.prepare(`
    SELECT e.*, i.number AS invoice_number FROM email_log e
    LEFT JOIN invoices i ON i.id = e.invoice_id
    WHERE e.user_id = ? ORDER BY e.id DESC LIMIT 50`).all(req.user.id));
});

// --- Facturation Stripe -------------------------------------------------------
app.post('/api/billing/checkout', requireAuth, async (req, res) => {
  const plan = req.body?.plan === 'pro' ? 'pro' : 'starter';
  if (!stripe || !STRIPE_PRICES[plan]) {
    return res.status(501).json({ error: 'Paiement non configuré sur cette instance (ajoutez les clés Stripe).' });
  }
  try {
    const s = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: STRIPE_PRICES[plan], quantity: 1 }],
      customer_email: req.user.stripe_customer_id ? undefined : req.user.email,
      customer: req.user.stripe_customer_id || undefined,
      metadata: { user_id: String(req.user.id), plan },
      success_url: `${APP_URL}/app.html?upgraded=1`,
      cancel_url: `${APP_URL}/app.html`,
    });
    res.json({ url: s.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/billing/portal', requireAuth, async (req, res) => {
  if (!stripe || !req.user.stripe_customer_id) {
    return res.status(501).json({ error: 'Aucun abonnement actif.' });
  }
  const s = await stripe.billingPortal.sessions.create({
    customer: req.user.stripe_customer_id,
    return_url: `${APP_URL}/app.html`,
  });
  res.json({ url: s.url });
});

// --- Planificateur de relances automatiques -----------------------------------
// Toutes les 10 min : pour chaque facture impayée en retard, envoie l'étape due
// la plus avancée si elle n'a pas déjà été envoyée. Idempotent via email_log.
async function runReminderSweep() {
  const candidates = db.prepare(`
    SELECT i.*, c.name AS client_name, c.email AS client_email,
      CAST(julianday('now') - julianday(i.due_date) AS INTEGER) AS days_overdue,
      u.email AS user_email, u.company AS user_company, u.first_name AS user_first_name,
      u.plan, u.trial_ends_at
    FROM invoices i
    JOIN clients c ON c.id = i.client_id
    JOIN users u ON u.id = i.user_id
    WHERE i.status = 'unpaid' AND i.reminders_paused = 0 AND i.due_date < date('now')`).all();

  for (const inv of candidates) {
    const user = {
      id: inv.user_id, email: inv.user_email, company: inv.user_company,
      first_name: inv.user_first_name, plan: inv.plan, trial_ends_at: inv.trial_ends_at,
    };
    if (!subscriptionActive(user)) continue;

    const dueStep = [...REMINDER_STEPS].reverse().find(s => inv.days_overdue >= s.daysOverdue);
    if (!dueStep) continue;
    const kind = `reminder_${dueStep.step}`;
    const already = db.prepare('SELECT 1 FROM email_log WHERE invoice_id = ? AND kind = ?').get(inv.id, kind);
    if (already) continue;

    const tpl = reminderTemplate(dueStep.step, inv, { name: inv.client_name, email: inv.client_email }, user);
    await send({
      userId: user.id, invoiceId: inv.id, kind,
      to: inv.client_email, replyTo: user.email, ...tpl,
    });
    console.log(`[relance] ${kind} → facture ${inv.number} (${inv.client_email})`);
  }
}

setInterval(() => runReminderSweep().catch(err => console.error('Sweep error:', err)), 10 * 60 * 1000);

app.listen(PORT, () => {
  console.log(`RelancePro en écoute sur ${APP_URL}`);
  runReminderSweep().catch(err => console.error('Sweep error:', err));
});

module.exports = { app, runReminderSweep };
