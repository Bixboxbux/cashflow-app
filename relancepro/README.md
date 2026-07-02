# RelancePro

**Relance automatique de factures impayées pour freelances, agences et TPE.**
Courtois à J+3, ferme à J+10, dernier avis avant mise en demeure à J+20 — arrêt automatique dès paiement.

👉 Toute la stratégie (10 idées évaluées, choix, copywriting, prospection, plan 7 jours) : [PLAYBOOK.md](./PLAYBOOK.md)

## Démarrage en 2 minutes

```bash
cd relancepro
npm install
cp .env.example .env   # optionnel : SMTP + Stripe
npm start
```

- Landing page : http://localhost:3000
- Application : http://localhost:3000/app.html

Sans configuration SMTP, les relances sont **journalisées en mode simulation** (visible dans le journal d'activité) — idéal pour tester. Sans clés Stripe, le produit fonctionne en essai gratuit.

## Fonctionnement

1. L'utilisateur crée un compte (essai 7 jours sans CB), ajoute ses clients et ses factures (numéro, montant, échéance).
2. Un planificateur interne (toutes les 10 min) détecte les factures impayées en retard et envoie la séquence :
   - **J+3** : rappel courtois
   - **J+10** : relance ferme
   - **J+20** : dernier avis avant mise en demeure (mention art. L441-10 / D441-5)
3. Les emails partent au nom de l'utilisateur (reply-to = sa boîte mail). Chaque étape n'est envoyée qu'une fois (idempotent via le journal).
4. « Marquer payée » arrête la séquence instantanément ; « Pause » la suspend (litige, geste commercial).
5. Abonnement via Stripe Checkout : Starter 29 €/mois, Pro 59 €/mois. Webhook `checkout.session.completed` active le plan.

## Stack

Node.js + Express · SQLite (better-sqlite3) · sessions + bcrypt · Nodemailer · Stripe Checkout · frontend HTML/JS vanilla (zéro build).

## Déploiement (Railway / Render / VPS)

1. `npm start` comme commande de démarrage, Node ≥ 18.
2. Renseigner les variables de `.env.example` (surtout `APP_URL`, `SESSION_SECRET`, SMTP, Stripe).
3. Configurer le webhook Stripe → `https://votredomaine/api/stripe/webhook` (événements `checkout.session.completed` et `customer.subscription.deleted`).
4. Le fichier SQLite doit être sur un volume persistant (`DB_PATH`).
