const nodemailer = require('nodemailer');
const db = require('./db');

const APP_URL = process.env.APP_URL || 'http://localhost:3000';

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
}

function euros(cents) {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}

function frDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR');
}

// ---------------------------------------------------------------------------
// Séquence de relance (envoyée au client final, au nom de l'utilisateur)
// step 1 = J+3 courtois, step 2 = J+10 ferme, step 3 = J+20 dernier avis
// ---------------------------------------------------------------------------
const REMINDER_STEPS = [
  { step: 1, daysOverdue: 3 },
  { step: 2, daysOverdue: 10 },
  { step: 3, daysOverdue: 20 },
];

function reminderTemplate(step, inv, client, user) {
  const amount = euros(inv.amount_cents);
  const due = frDate(inv.due_date);
  const sender = user.company || user.first_name || user.email;

  if (step === 1) {
    return {
      subject: `Rappel courtois — facture ${inv.number} (${amount})`,
      body:
`Bonjour ${client.name},

Sauf erreur de notre part, la facture ${inv.number} d'un montant de ${amount}, arrivée à échéance le ${due}, ne nous est pas encore parvenue.

Il s'agit sans doute d'un simple oubli. Pourriez-vous procéder au règlement dans les prochains jours ?

Si le paiement a déjà été effectué, merci d'ignorer ce message.

Bien cordialement,
${sender}`,
    };
  }
  if (step === 2) {
    return {
      subject: `Relance — facture ${inv.number} en retard de paiement (${amount})`,
      body:
`Bonjour ${client.name},

Malgré notre précédent rappel, la facture ${inv.number} d'un montant de ${amount}, échue le ${due}, demeure impayée à ce jour.

Nous vous remercions de procéder à son règlement sous 7 jours.

En cas de difficulté ou de désaccord, contactez-nous rapidement afin que nous trouvions une solution ensemble.

Cordialement,
${sender}`,
    };
  }
  return {
    subject: `Dernier avis avant mise en demeure — facture ${inv.number} (${amount})`,
    body:
`Bonjour ${client.name},

Malgré nos relances des dernières semaines, la facture ${inv.number} d'un montant de ${amount}, échue le ${due}, reste impayée.

Sans règlement de votre part sous 8 jours, nous nous verrons contraints d'engager une procédure de mise en demeure, entraînant l'application des pénalités de retard et de l'indemnité forfaitaire de recouvrement de 40 € prévues aux articles L441-10 et D441-5 du Code de commerce.

Nous préférerions sincèrement éviter cette étape.

Cordialement,
${sender}`,
  };
}

// ---------------------------------------------------------------------------
// Emails d'onboarding (envoyés à l'utilisateur)
// ---------------------------------------------------------------------------
function onboardingWelcome(user) {
  return {
    subject: 'Votre première relance peut partir dans 5 minutes',
    body:
`Bonjour ${user.first_name || ''},

Bienvenue sur RelancePro. Voici les 3 étapes pour récupérer votre premier impayé :

1. Ajoutez un client (30 secondes)
2. Ajoutez sa facture en retard (30 secondes)
3. Cliquez sur « Relancer maintenant » — ou laissez la séquence automatique faire le travail (J+3 courtois, J+10 ferme, J+20 dernier avis)

La plupart de nos utilisateurs reçoivent un paiement sous 7 jours après la première relance.

C'est parti : ${APP_URL}/app.html

— L'équipe RelancePro`,
  };
}

// ---------------------------------------------------------------------------
// Envoi + journalisation. Sans SMTP configuré → mode simulation (journalisé).
// ---------------------------------------------------------------------------
const logEmail = db.prepare(
  `INSERT INTO email_log (user_id, invoice_id, kind, recipient, subject, delivery)
   VALUES (?, ?, ?, ?, ?, ?)`
);

async function send({ userId, invoiceId = null, kind, to, subject, body, replyTo }) {
  let delivery = 'simulated';
  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM || 'RelancePro <no-reply@relancepro.app>',
        to,
        replyTo,
        subject,
        text: body,
      });
      delivery = 'sent';
    } catch (err) {
      console.error('Email send failed:', err.message);
      delivery = 'failed';
    }
  }
  logEmail.run(userId, invoiceId, kind, to, subject, delivery);
  return delivery;
}

module.exports = { REMINDER_STEPS, reminderTemplate, onboardingWelcome, send, euros };
