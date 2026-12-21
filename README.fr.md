---
last-reviewed: 2026-12-19
status: active
---

# MapleSpike — Quill

<p align="center">
  <img src="assets/logo/logo.svg" alt="Logo de Quill" width="120" />
</p>

<p align="center">
  <strong>Pipeline canadien souverain de données gouvernementales, natif pour l'IA</strong> : une couche unifiée pour les données gouvernementales, le suivi de l'influence des entreprises, la surveillance des comités, le renseignement réglementaire et le suivi des acteurs politiques. Construit sans dépense infonuagique externe, déployé sur un cluster K3s.
</p>

<p align="center">
  <a href="https://github.com/maplespike/quill"><img src="https://img.shields.io/badge/status-active-brightgreen" alt="Statut : actif"></a>
  <a href="./LICENSE">Licence : AGPL-3.0-only</a>
  <a href=".github/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/maplespike/quill/ci.yml" alt="CI"></a>
</p>

> **Produit MCP de couche de données :** [MapleSpike Quill](./docs/products/quill.md). *Quill lit le Canada pour que votre IA n'ait pas à mentir à ce sujet.*
>
> **Acceptation du MVP :** [docs/MVP.md](./docs/MVP.md) fixe la portée de livraison ([#790](https://github.com/maplespike/quill/issues/790)).

**Statut :** Développement actif · **Licence :** [`AGPL-3.0-only`](./LICENSE) · **Pile :** TypeScript + Python + NixOS/K3s (backend) · Astro + React + Tailwind v4 (portail) *+ Quill (MCP de couche de données)*

> **Note de renommage (2026-07) :** Le répertoire de travail est passé de `maplespike/` à `quill/`. Les identifiants de produit (images de conteneurs, ressources K8s, sorties Nix, chart Helm) sont maintenant `quill-*`. Les identifiants de marque sont conservés : la **télécommande GitHub** (`git@github.com:maplespike/quill.git`), la portée npm `@maplespike/*`, le domaine `maplespike.ca`, le DNS privé, l'espace de noms K8s `maplespike` et l'utilisateur PostgreSQL. Voir [ADR 0007](./docs/decisions/0007-repo-rename.md) pour le dossier de décision et [CHANGELOG.md](./CHANGELOG.md) pour le diff exécuté.
>
> **Métriques actuelles :** [docs/metrics.json](./docs/metrics.json) : 207 modules, **186 outils MCP** (dont `x402-deposit`, désactivé en attendant [#1532](https://github.com/maplespike/quill/issues/1532)), ~247 000 lignes TS, 14 paquets comptés dans 17 répertoires `packages/` (voir `packages` dans metrics.json pour les 3 répertoires non comptés et leur raison).

---

## Statut et preuves

Étiquettes de statut : **conception** (planifié), **prototype** (code expérimental), **fusionné** (sur `main`), **déployé** (livré à une cible), **en direct** (sert du trafic avec une preuve), **mesuré** (une preuve enregistrée existe), **différé** (le code existe, mais la surface est désactivée jusqu'à l'arrivée des preuves).

| Surface | Statut | Preuve |
|---------|--------|--------|
| Modules d'ingestion (207 enregistrés) | fusionné; nombre mesuré | [docs/metrics.json](./docs/metrics.json); la fraîcheur par source n'est pas revendiquée ici |
| Outils MCP (186 enregistrés) | fusionné; nombre mesuré | [docs/metrics.json](./docs/metrics.json); les preuves d'utilisation et de valeur sont suivies dans [#1561](https://github.com/maplespike/quill/issues/1561) |
| `x402-deposit` | **différé / désactivé** | Désactivé (`X402_ENABLED` off) jusqu'à l'arrivée de la preuve de préproduction et des preuves de rejeu : [#1532](https://github.com/maplespike/quill/issues/1532), [#1558](https://github.com/maplespike/quill/issues/1558) |
| Facturation Stripe | **différée** | Aucune preuve de mise en service. La facturation de production reste désactivée jusqu'aux preuves de facturation, de rejeu et de rotation : [#1536](https://github.com/maplespike/quill/issues/1536), [#1558](https://github.com/maplespike/quill/issues/1558), [#1070](https://github.com/maplespike/quill/issues/1070) |
| Facturation crypto et Interac | conception | [ROADMAP.md](./ROADMAP.md) phase 6 |
| Pile locale Compose | prototype | [Lancer la pile locale](#lancer-la-pile-locale-et-le-test-de-fum%C3%A9e) |
| Workflows CI et déploiement | fusionné | [.github/workflows/ci.yml](./.github/workflows/ci.yml); l'état de production en direct n'est pas revendiqué par ce README |

Les comptes de ce fichier viennent de [docs/metrics.json](./docs/metrics.json). La barrière `scripts/check-readme-claims.mjs` vérifie ce README et [README.md](./README.md) par rapport à ce fichier et aux marqueurs de statut dans [docs/claims.json](./docs/claims.json).

---

## Ce que c'est

MapleSpike recherche, ingère, vérifie et présente **207 modules de données** provenant de sources gouvernementales canadiennes et d'autres sources du secteur public. Les conditions des sources varient selon l'éditeur et le jeu de données; la disponibilité publique n'établit pas le droit de réutilisation.

**Couverture :**
- **Noyau fédéral** : IRCC immigration, StatCan WDS (IPC/PIB/travail/population/commerce), Santé Canada, CRA Charity, budget fédéral, divulgation proactive, ATI, INRP, espèces en péril, évaluation d'impact, CIPO, SCHL
- **Parlement et comités** : comités de la Chambre et du Sénat, Hansard, Gazette du Canada, LEGISinfo
- **Réglementation et surveillance** : OAG, PBO, Commissariat à l'éthique, Commissariat au lobbying, Bureau de la concurrence, CRTC, Commissariat à la protection de la vie privée, Commissariat à l'information, Langues officielles, CHRC, OSFI, FCAC, FINTRAC, SADC
- **Entreprises et influence** : registre du lobbying, marchés publics, opérations d'initiés SEDI, dépôts SEDAR+, Corporations Canada, flux RSS d'ONG et de groupes de réflexion, suivi du récit du FEM
- **Provincial** : les 13 législatures, 13 portails CKAN, 273 organismes de réglementation dans 21 catégories (valeurs mobilières, barreaux, SIU de la police, ingénierie, médecine, enseignement, etc.)
- **Municipal** : 19 villes avec récupérateurs de données ouvertes directs, 3 490+ par fédération CKAN provinciale, autorités régionales (Peel, York, Durham, Metro Vancouver, CRD)
- **Justice et droit** : jurisprudence CanLII, 116 000+ décisions A2AJ, XML législatif de Justice Canada, tribunaux fédéraux, e-Laws de l'Ontario, lois de la Colombie-Britannique
- **Temps réel** : alertes météorologiques d'ECCC (CAP-CP), temps d'attente de l'ASFC, décisions de la Commission des libérations conditionnelles
- **Syndicats et travail** : rapports annuels de la CUPE, d'Unifor et du PSAC, agrégats de StatCan
- **Universités** : données d'inscription CUDO, subventions Trois Conseils, CKAN par établissement
- **Médias et radiodiffusion** : rapports de marché du CRTC, graphiques de propriété, Fonds des médias du Canada, Téléfilm, Loi sur les nouvelles en ligne
- **Défense et anciens combattants** : personnel du MDN, marchés publics
- **SDK** : @maplespike/sdk, client TypeScript typé (double CJS/ESM). Voir [docs/metrics.json](./docs/metrics.json) pour la couverture actuelle des modules.

Les enregistrements peuvent inclure des hachages SHA-256, la provenance des sources et des métadonnées de piste d'audit. Les hachages permettent des comparaisons d'intégrité; ils n'établissent ni l'authenticité de la source ni les droits de réutilisation.

**Métriques actuelles :** voir [docs/metrics.json](./docs/metrics.json) pour les comptes de modules, d'outils et de lignes. L'état des compilations et des tests vient des résultats CI. Le moteur de références croisées relie lobbying ↔ comités ↔ GIC ↔ contrats ↔ élections.

---

## Structure du dépôt

```
quill/
├── packages/
│   ├── pipeline-core/    # Ingestion, vérification, audit (bibliothèque partagée)
│   ├── engine/           # Résolution d'entités, construction de graphes, signaux, briefs
│   ├── portal/           # Portail développeur et page d'accueil (Astro + React + Tailwind)
│   ├── api-server/       # Passerelle API REST (auth, limites de débit, usage)
│   ├── quill-mcp/        # Quill : serveur MCP de couche de données (186 outils MCP; `x402-deposit` est désactivé en attendant #1532)
│   ├── sdk/              # Client TypeScript (@maplespike/sdk)
│   ├── sdk-python/       # Client Python (`quill-sdk` sur PyPI)
│   ├── legal-core/       # SDK de données juridiques
│   └── legislation/      # Analyseur XML de lois
├── docs/                 # Documentation d'architecture, feuille de route, analyse, liste MVP (`docs/MVP.md`)
├── CONTRIBUTING.md       # Guide du contributeur
├── .hermes/              # Plans d'analyse et rétrospectives
├── .sisyphus/            # Plans d'orchestration
├── flake.nix             # Construction Nix (délègue à nixos-config)
├── ROADMAP.md            # Feuille de route détaillée et inventaire des fichiers
└── tsconfig.json         # Configuration TypeScript partagée
```

---

## Plan de construction (7 phases)

```
pipeline-core ──→ SQLite DB ──→ MCP server (186 outils MCP; x402 désactivé en attendant #1532) ──→ Dashboard / Console
     │                                                             │
     └── Engine reads same DB ──→ briefs/signals ─────────────────┘
                                                                     │
                                         Portal (Astro/React) ──┘
```

| Phase | Contenu | Statut |
|-------|---------|--------|
| 1 | **Base de données partagée** : interface D1 → enveloppe `better-sqlite3`, migration de schéma | ✅ fusionné |
| 2 | **Brancher l'ingestion** : analyse CSV d'entreprises + insertion DB, requêtes d'influence réelles | ✅ fusionné |
| 3 | **Brancher MCP** : 186 outils MCP reliés à des gestionnaires adossés à la base de données; `x402-deposit` figure dans la liste d'outils mais est désactivé en attendant la preuve de préproduction ([#1532](https://github.com/maplespike/quill/issues/1532)) | ✅ fusionné |
| 4 | **Intégration du moteur** : résolution d'entités + génération de briefs lit la base partagée | ✅ fusionné |
| 5 | **Tableau de bord** : lit les données MCP et API | ✅ fusionné |
| 6 | **SaaS / API publique** : facturation et console développeur | 🟡 **Différée** : le code Stripe existe; la facturation de production reste désactivée jusqu'aux preuves ([#1536](https://github.com/maplespike/quill/issues/1536), [#1558](https://github.com/maplespike/quill/issues/1558), [#1070](https://github.com/maplespike/quill/issues/1070)); crypto et Interac en conception |
| 7 | **CI/CD + marque blanche** : GitHub Actions, locataires d'entreprise, mode journalisme | 🔴 à faire |

Voir [ROADMAP.md](./ROADMAP.md) pour le plan détaillé. Architecture : [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Démarrage rapide

```bash
# Cloner (le dépôt s'appelle maintenant `quill`, anciennement `maplespike`)
git clone git@github.com:maplespike/quill.git
cd quill

# Installer les dépendances
pnpm install

# Construire tous les paquets
pnpm run build

# Démarrer le serveur MCP (stdio local)
cd packages/quill-mcp
pnpm start
```

**Outils MCP :** 186 outils MCP sont enregistrés dans le serveur. Ils sont reliés à des données locales SQLite et à des récupérateurs de sources; l'enregistrement d'un outil n'est pas une preuve de mise en service. `x402-deposit` figure dans la liste d'outils mais est désactivé (`X402_ENABLED` off) jusqu'à l'arrivée de la preuve de préproduction dans [#1532](https://github.com/maplespike/quill/issues/1532).

**Guide de déploiement complet :** voir [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

---

## Lancer la pile locale et le test de fumée

Le script `scripts/dev-up.sh` gère l'initialisation de l'environnement, la construction des images et l'orchestration `docker compose`. Le script `scripts/e2e-smoke.sh` vérifie que les trois services sont en santé. Ces deux scripts sont la référence; préférez-les à `docker compose` brut.

### Prérequis

- Docker Desktop 4.x+ **ou** le greffon `docker-compose-plugin` (l'enveloppe préfère `docker compose` et se rabat sur `docker-compose` v1)
- Environ 4 Go de mémoire libre pour les trois conteneurs
- Ports `8082` (API), `3001` (MCP), `8080` (portail) libres sur l'hôte
- Aucune installation `pnpm` côté hôte : le Dockerfile exécute `pnpm install` dans chaque image

### Démarrer la pile

```bash
# Premier lancement : construit les images au besoin, démarre au premier plan,
# attend /v1/health, puis suit les journaux.
./scripts/dev-up.sh

# Détaché : retourne immédiatement (utile en tmux ou en CI).
./scripts/dev-up.sh --detach

# Reconstruction complète après un changement de Dockerfile ou de docker-compose.yml.
./scripts/dev-up.sh --rebuild

# Suivre les journaux d'une pile déjà lancée.
./scripts/dev-up.sh --logs

# Arrêter (retire les conteneurs et les orphelins; .env est conservé).
./scripts/dev-up.sh --down
```

L'enveloppe copie `.env.example` vers `.env` au premier lancement pour que l'API et le MCP aient des valeurs par défaut non vides pour `JWT_SECRET` et `QUILL_API_KEY`. Modifiez `.env` pour remplacer le stockage de l'API (`memory`, `sqlite` ou `postgres`), les ports, les origines CORS, l'URL de la passerelle IA ou les réglages Postgres. Relancez `./scripts/dev-up.sh --down && ./scripts/dev-up.sh` pour appliquer les changements.

### Exécuter le test de fumée de bout en bout

```bash
# Autonome : démarre la pile, teste chaque point de terminaison et arrête.
./scripts/e2e-smoke.sh --mode=compose --up --down

# Ou contre une pile déjà lancée.
./scripts/e2e-smoke.sh --mode=local

# Cibler d'autres hôtes ou ports.
./scripts/e2e-smoke.sh --mode=local \
  --api=http://localhost:8082 \
  --portal=http://localhost:8080 \
  --mcp=http://localhost:3001
```

Le test attend les points d'amorçage (`$API_URL/v1/health`, `$PORTAL_URL/`, `$MCP_URL/health`), puis vérifie : santé de l'API (`200` avec un champ `status`), OpenAPI (`GET /v1/openapi.json`, spécification dans `data`, OpenAPI 3.x avec `paths`), portail (`GET /` contient `maplespike` ou `<html`), santé MCP (`GET /health` avec `status` et `tools`).

Il n'y a pas de route `GET /v1/modules` et pas de route MCP `/healthz`; la production renvoie `404 NOT_FOUND` pour les deux (vérifié le 2026-12-16). Utilisez `GET /v1/status` et `GET /v1/openapi.json`.

Codes de sortie : `0` pour tout réussi, `1` pour au moins un échec, `2` pour une dépendance manquante ou un argument invalide.

### Après le démarrage

| Service | URL |
|---------|-----|
| Portail (Astro statique + `server.py`) | http://localhost:8080 |
| API | http://localhost:8082 |
| OpenAPI de l'API | http://localhost:8082/v1/openapi.json |
| MCP (HTTP / SSE) | http://localhost:3001 |

Arrêtez la pile avec `./scripts/dev-up.sh --down`.

---

## Sources de données

| Source | Méthode | Couverture |
|--------|---------|------------|
| Comités de la Chambre des communes | Récupération XML | 30 comités, transcriptions Hansard, indicateurs de huis clos |
| Comités du Sénat | Récupération XML | 20 comités via sencanada.ca |
| Registre du lobbying (OCL) | Export CSV CKAN | Tout le lobbying fédéral depuis 1996 |
| Gazette du Canada | RSS + récupération des détails | Parties I (projets), II (règlements), III (lois) |
| Nominations du GIC | CKAN + API Infobase | Nominations par le gouverneur en conseil, décrets |
| CanadaBuys / marchés publics | RSS + CKAN | Avis d'appel d'offres, attributions, divulgation proactive |
| Lobbying provincial | CKAN + recherche de registre | Les 13 provinces et territoires |
| Élections Canada | CKAN + analyse HTML | Registre des tiers, rapports de dépenses |
| Organismes de bienfaisance CRA | Recherche HTML | Finances, dirigeants et programmes |
| Déclarations de dirigeants | RSS (GlobeNewswire + fils IR) | 17 dirigeants suivis dans la banque, les télécommunications et les médias |
| Acteurs d'influence | Catalogue + CKAN | 32 OI, ONG, groupes de réflexion et cabinets |
| Organismes de surveillance | RSS + HTML + API JSON | OAG, PBO, Commissariat à l'éthique, Commissariat au lobbying, Bureau de la concurrence, CRTC |
| Décisions CanLII | API REST | Tribunaux fédéraux et provinciaux, graphes de citations |
| LMIA | CSV CKAN | Données trimestrielles d'ESDC, recherche d'employeur et de profession |
| Statistique Canada | API WDS/SDMX | Données économiques, démographiques et de santé |
| open.canada.ca | API CKAN | Portail fédéral de données ouvertes |
| Portails provinciaux | API CKAN | ON, BC, AB, QC |

---

## Déploiement

> **Déploiement actuel :** Docker Compose pour le développement local via `./scripts/dev-up.sh` (API : :8082, MCP : :3001, portail : :8080)
>
> **Prévu :** déploiement K8s dans la phase 3 de [ROADMAP.md](./ROADMAP.md)
>
> **Images de conteneurs :** `quill-mcp:dev`, `quill-api:dev`, `quill-portal:dev`

La recette de référence pour les contributeurs est **[Lancer la pile locale](#lancer-la-pile-locale-et-le-test-de-fum%C3%A9e)** ci-dessus : utilisez `scripts/dev-up.sh` et `scripts/e2e-smoke.sh` plutôt que `docker-compose up -d` brut.

Pour les notes de déploiement, voir [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

**État de l'infrastructure :**
- Pile Compose locale : documentée dans ce README; les résultats du test de fumée se lisent dans la CI
- Tunnel Cloudflare : configuré pour `quill.maplespike.ca`, `api.maplespike.ca` et `mcp.maplespike.ca`; l'état en direct demande une lecture publique sans session
- Pages Cloudflare : configurées pour `maplespike.ca` et `www.maplespike.ca`; l'état en direct demande une lecture publique sans session
- Passage en production : **différé**. Suivre `#1536`, `#1558`, `#1070` et la phase 4 de [ROADMAP.md](./ROADMAP.md); Stripe reste désactivé jusqu'à l'arrivée des preuves

Intention de conception : les données du backend restent sur une infrastructure canadienne, sans dépense infonuagique externe.

---

## CI/CD

GitHub Actions pilote le modèle de déploiement à deux environnements :

| Branche | Workflow | Action |
|---------|----------|--------|
| `main` | CI (`ci.yml`) | Exécute les tests à chaque envoi |
| `main` | Deploy Dev (`deploy-dev.yml`) | Construit et déploie vers l'espace de noms `maplespike-dev` |
| `prod` | Deploy Prod (`deploy-prod.yml`) | Construit et déploie vers l'espace de noms `quill-prod` |

Les images de conteneurs sont étiquetées `:dev` pour les constructions de développement et `:latest` pour la production. Chaque workflow construit, pousse vers le registre et applique les manifestes Kubernetes correspondants dans `k8s/dev/` ou `k8s/prod/`.

---

## Projets liés

- [Frostbite Gazette](https://github.com/reverb256/Frostbite-Gazette) : journalisme politique canadien organisé par IA (premier consommateur de maplespike).
- [mcp-canada](https://github.com/reverb256/mcp-canada) : outils MCP pour le gouvernement canadien (précurseur de MapleSpike).

---

## Licences

Quill est distribué sous la **GNU Affero General Public License, version 3 seulement** ([`AGPL-3.0-only`](./LICENSE)). Chaque paquet de l'espace de travail déclare la même licence, chaque fichier source de première partie porte le même `SPDX-License-Identifier`, et chaque paquet publié inclut une copie du texte de la licence. [`LICENSE.md`](./LICENSE.md) consigne la décision et sa portée.

[`NOTICE`](./NOTICE) contient les avis sur les tiers et les données publiques : attribution de la Licence sur les renseignements du gouvernement ouvert – Canada, avis de droit d'auteur de la Couronne, permissions de reproduction de la Chambre des communes et du Sénat, avis sur l'*Ordonnance sur la reproduction des textes législatifs fédéraux*, ainsi que les avis de licence pour le matériel intégré ou adapté.

Les conditions des données sources sont distinctes des licences logicielles. Elles varient selon l'éditeur et le jeu de données. Quill n'accorde pas de droits indépendants de réutilisation sur le contenu source. Les attributions et avis requis figurent dans [DATA-LICENSES.md](./DATA-LICENSES.md) (miroir sur le site à `/data-sources`); voir [l'audit des sources](./docs/licensing-audit.md) et consultez les conditions originales de l'éditeur.

## Mode de construction

Quill est développé par une flotte d'agents autonomes sous direction humaine. [`docs/AGENT-WORKFLOW.md`](./docs/AGENT-WORKFLOW.md) explique le flux de travail, ses règles et comment contribuer sans cette flotte.
