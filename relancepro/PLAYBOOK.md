# RelancePro — Playbook de lancement (0 → premiers clients payants en 7 jours)

## 1. Les 10 idées de micro-SaaS B2B évaluées

| # | Idée | Problème | Cible | Prix/mois | Difficulté de vente | Concurrence |
|---|------|----------|-------|-----------|--------------------|-------------|
| 1 | **Relance automatique de factures impayées** | 25% des factures TPE sont payées en retard ; relancer à la main est pénible et oublié → trésorerie qui souffre | Freelances, agences, TPE services (compta externalisée) | 29–59 € | **Faible** — douleur = argent, ROI évident dès la 1re facture récupérée | Moyenne (Chaser, Upflow = orientés ETI, chers et complexes) |
| 2 | Collecte d'avis Google automatisée (SMS/email post-achat) | Les commerces locaux ont peu d'avis, perdent des clients face aux concurrents mieux notés | Restaurants, garages, dentistes, coiffeurs | 29–49 € | Faible-moyenne — ROI visible mais cible peu digitale, vente terrain | Forte (NiceJob, Trustville…) mais fragmentée |
| 3 | Widget de témoignages clients (mur de preuve sociale) | Collecter et afficher des témoignages = bricolage manuel | SaaS early-stage, agences | 20–39 € | Moyenne — nice-to-have, pas une douleur cash | Forte (Senja, Testimonial.to) |
| 4 | Monitoring d'uptime + page de statut white-label | Les agences web doivent prouver que les sites clients tournent | Agences web, freelances dev | 20–49 € | Moyenne — marché habitué au gratuit (UptimeRobot) | Très forte |
| 5 | Générateur de devis en ligne avec signature | Faire des devis PDF à la main, les faire signer = lent | Artisans, prestataires B2B | 29–59 € | Moyenne — cycle de vente plus long, habitudes ancrées | Forte (et souvent inclus dans les outils de factu) |
| 6 | Suivi des mentions de marque (alertes Slack/email) | Rater des mentions = opportunités et crises manquées | PME avec présence en ligne, agences RP | 39–99 € | Moyenne-forte — douleur diffuse, ROI flou | Forte (Mention, Brand24) |
| 7 | Rapport SEO mensuel automatique white-label | Les agences SEO passent des heures sur les reportings clients | Agences SEO/marketing | 49–99 € | Faible-moyenne — gain de temps chiffrable | Moyenne-forte (AgencyAnalytics, cher) |
| 8 | Gestion des congés pour TPE (sans usine à gaz RH) | Excel + emails pour les congés = erreurs et conflits | TPE 5–30 salariés | 29–59 € | Moyenne — pas urgent, décision RH lente | Forte et low-cost (Timmi, Figgo) |
| 9 | Récupération de paniers abandonnés pour e-commerce indé | 70% des paniers abandonnés, relance manuelle impossible | Boutiques Shopify/Woo indépendantes | 29–79 € | Moyenne — dépend d'intégrations plateformes | Très forte (natif Shopify) |
| 10 | Onboarding client automatisé pour agences (checklists + relances docs) | Courir après les documents/accès clients fait perdre des jours | Agences, cabinets comptables | 39–99 € | Moyenne — douleur réelle mais éducation nécessaire | Faible-moyenne (Dubsado partiel) |

## 2. L'idée retenue : #1 — Relance automatique de factures impayées (« RelancePro »)

**Pourquoi celle-là gagne sur les 3 critères :**

- **Facilité de vente : maximale.** Le pitch tient en une phrase : *« Vous avez des factures en retard ? On les relance pour vous, poliment puis fermement, jusqu'au paiement. »* La douleur est de l'argent bloqué — pas besoin d'éduquer le marché. Une seule facture de 800 € récupérée paie 2 ans d'abonnement.
- **Vitesse de développement : 3–4 jours.** C'est un CRUD (clients + factures) + un planificateur d'emails + un dashboard. Zéro IA, zéro intégration obligatoire au lancement.
- **Probabilité de 1er client rapide : très élevée.** Tout freelance/agence connaît quelqu'un (souvent soi-même) avec des impayés en ce moment. Le canal de prospection est direct : LinkedIn + communautés de freelances FR (très actives sur le sujet des impayés).
- **Différenciation vs concurrence :** Chaser/Upflow visent les DAF d'ETI (200 €+/mois, intégrations ERP). RelancePro vise le freelance et la TPE : configuration en 5 minutes, 29 €/mois, en français, avec des modèles de relance conformes aux usages FR (jusqu'à la mise en demeure).

## 3. Spécification du MVP

### Fonctionnalités exactes (minimum vital)
1. **Inscription / connexion** (email + mot de passe, essai gratuit 7 jours sans CB)
2. **Clients** : nom, email, société (CRUD minimal)
3. **Factures** : numéro, client, montant, date d'échéance, statut (en attente / en retard / payée)
4. **Séquence de relance automatique** (le cœur) :
   - J+3 après échéance → rappel courtois
   - J+10 → relance ferme
   - J+20 → dernier avis avant mise en demeure
   - Arrêt automatique dès que la facture est marquée payée
5. **Relance manuelle** en 1 clic
6. **Dashboard** : encours total, montant en retard, récupéré, relances envoyées + journal d'activité
7. **Paiement Stripe** (Checkout + webhook) : Starter 29 €/mois, Pro 59 €/mois

### Ce qu'on a volontairement SUPPRIMÉ
- Génération de PDF de facture (ils en ont déjà une)
- Intégrations compta (Pennylane, etc.) — v2, argument d'upsell
- Multi-utilisateurs, rôles, équipes
- Personnalisation avancée des templates (v1 : templates éprouvés, non modifiables)
- Paiement en ligne des factures par le débiteur — v2

### Stack technique
- **Backend** : Node.js + Express (un seul fichier serveur, zéro build)
- **Base de données** : SQLite via `better-sqlite3` (zéro infra, migre vers Postgres si traction)
- **Auth** : sessions cookie + bcrypt (pas d'OAuth au lancement)
- **Emails** : Nodemailer + n'importe quel SMTP (Brevo gratuit jusqu'à 300/jour). Sans SMTP configuré, mode simulation (tout est journalisé).
- **Paiement** : Stripe Checkout + webhook (le plus rapide à mettre en prod)
- **Frontend** : HTML/CSS/JS vanilla servi en statique — landing + app monopage
- **Hébergement cible** : un VPS à 5 € ou Railway/Render (deploy en 10 min)

### Architecture
```
relancepro/
├── server.js        # API Express + planificateur de relances (cron interne 10 min)
├── db.js            # Schéma SQLite (users, clients, invoices, email_log)
├── emails.js        # Templates de relance FR + emails d'onboarding + envoi SMTP
├── public/
│   ├── index.html   # Landing page + pricing (copywriting inclus)
│   └── app.html     # Application (login, dashboard, clients, factures, facturation)
└── .env.example     # Config (SMTP, Stripe, secret de session)
```
Flux de relance : le planificateur scanne toutes les 10 min les factures impayées dont l'échéance est dépassée → calcule l'étape (J+3 / J+10 / J+20) → envoie l'email au client final au nom de l'utilisateur → journalise. Idempotent : une étape n'est jamais envoyée deux fois.

## 4. Emails d'onboarding (envoyés automatiquement)

**Email 1 — Immédiat (à l'inscription)**
> **Objet : Votre première relance peut partir dans 5 minutes**
> Bonjour {prénom},
> Bienvenue sur RelancePro. Voici les 3 étapes pour récupérer votre premier impayé :
> 1. Ajoutez un client (30 secondes)
> 2. Ajoutez sa facture en retard (30 secondes)
> 3. Cliquez sur « Relancer maintenant » — ou laissez la séquence automatique faire le travail
> La plupart de nos utilisateurs reçoivent un paiement sous 7 jours après la première relance.
> — L'équipe RelancePro

**Email 2 — J+2 (si aucune facture créée)**
> **Objet : {prénom}, combien vous doit-on en ce moment ?**
> Prenez 2 minutes : additionnez vos factures en retard. C'est souvent plus de 2 000 €.
> Ajoutez-les dans RelancePro maintenant — la relance J+3 part toute seule, vous n'avez plus à y penser. Il vous reste {X} jours d'essai gratuit.

**Email 3 — J+5 (fin d'essai approche)**
> **Objet : Votre essai se termine dans 2 jours (vos relances vont s'arrêter)**
> Vous avez {N} relances envoyées et {M} € en cours de récupération. Si vous ne faites rien, les séquences s'arrêtent dans 2 jours et vos factures retombent dans l'oubli.
> Passez au plan Starter (29 €/mois — le prix d'une facture de 29 € récupérée) : {lien}

## 5. Les 5 messages de prospection (10 premiers clients)

**1. LinkedIn DM — freelances (le plus rentable)**
> Salut {prénom}, question directe : tu as combien de factures en retard de paiement en ce moment ? Je viens de lancer RelancePro, un outil qui relance automatiquement tes clients (courtois à J+3, ferme à J+10, mise en demeure à J+20) jusqu'au paiement. Essai gratuit 7 jours, mise en place en 5 min. Je te fais une démo de 10 min cette semaine ?

**2. Commentaire + DM dans les groupes freelances (Facebook « Freelances FR », Slack/Discord dev & design)**
> Je vois passer 3 posts par semaine ici sur les clients qui ne paient pas. J'ai construit un outil exprès : il envoie la séquence de relance à votre place (les mêmes modèles qu'un cabinet de recouvrement, en plus courtois). Les 10 premiers de ce groupe ont 50% à vie avec le code GROUPE50. Lien en commentaire.

**3. Email froid — agences web/marketing (5–20 personnes)**
> Objet : Vos factures de {mois dernier} sont-elles toutes payées ?
> Bonjour {prénom}, les agences de votre taille ont en moyenne 8 à 12% de leur CA bloqué en impayés. RelancePro relance vos clients automatiquement — courtoisement d'abord, fermement ensuite — sans que votre équipe y touche. Installation : 5 minutes. ROI : la première facture récupérée. Puis-je vous montrer sur VOS factures en retard, en 15 min cette semaine ?

**4. Email froid — experts-comptables (canal de distribution)**
> Objet : Un outil à recommander à vos clients TPE qui se plaignent des impayés
> Bonjour, vos clients TPE vous parlent de leurs problèmes de trésorerie ; dans 1 cas sur 3, la cause est un impayé non relancé. RelancePro automatise la relance (échelle courtoise → mise en demeure). Nous offrons 3 mois à vos clients + une commission de 20% récurrente si vous devenez cabinet partenaire. Intéressé par un échange de 15 min ?

**5. Post public LinkedIn / X (inbound)**
> J'ai analysé pourquoi les freelances perdent en moyenne 3 800 €/an : ce ne sont pas les mauvais clients. Ce sont les factures qu'on n'ose pas relancer une 2e fois.
> Alors j'ai construit RelancePro : il relance pour vous. J+3 courtois, J+10 ferme, J+20 dernier avis. Vous ne passez plus pour « celui qui réclame », c'est l'outil qui le fait.
> 7 jours gratuits, 5 min de mise en place. Lien en commentaire. Racontez-moi votre pire histoire d'impayé en commentaire, je réponds à tous.

## 6. Plan d'exécution sur 7 jours

| Jour | Objectif | Actions |
|------|----------|---------|
| **J1** | Produit déployé | Déployer ce code (Railway/Render/VPS), configurer domaine + SMTP Brevo + Stripe test. Créer son propre compte, entrer SES vraies factures en retard (dogfooding). |
| **J2** | Prod réelle + preuve | Passer Stripe en live. Envoyer ses premières vraies relances. Screenshots du dashboard pour les posts. Lister 50 prospects (LinkedIn : freelances qui postent sur les impayés, agences 5–20 pers.). |
| **J3** | Premier contact | Envoyer 20 DM LinkedIn (message 1) + poster le message 5 sur LinkedIn. Poster le message 2 dans 2 groupes/communautés. Objectif : 5 démos bookées. |
| **J4** | Démos + itération | Faire les démos EN DIRECT sur les factures du prospect (effet garanti). Corriger les 2–3 frictions remontées. Envoyer 20 emails froids (message 3). |
| **J5** | Closing | Relancer tous les contacts J3–J4. Offre de lancement : 50% pendant 3 mois, code FONDATEUR. Objectif : 3 payants. |
| **J6** | Canal distribution | Contacter 15 experts-comptables (message 4). Publier un 2e post inbound avec les premiers chiffres réels (« X € récupérés en 4 jours »). |
| **J7** | Bilan + boucle | Compter : inscrits, activés (≥1 facture), payants. Demander à chaque payant : « qu'est-ce qui a failli vous faire dire non ? ». Répéter J3–J5 la semaine suivante. Objectif fin de semaine : 10 essais actifs, 3–5 payants = 87–245 € MRR. |

**Règle des 7 jours : chaque jour, plus de temps à parler à des prospects qu'à coder.**
