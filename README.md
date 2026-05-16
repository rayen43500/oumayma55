# Gestion des expéditions Import / Export

Application full-stack de gestion logistique (ERP) : expéditions, remorques, suivi temps réel, incidents et documents.

## Architecture

```
oumayma/
├── frontend/          # React + Vite + Tailwind
├── backend/           # Node.js + Express + Mongoose
├── database/          # Documentation schéma MongoDB
├── storage/           # Fichiers uploadés (photos, PDF)
├── docker-compose.yml
└── Dockerfile
```
```
Client React  →  API REST Express  →  MongoDB
                        ↓
                 storage/uploads (ou Cloudinary)
```

## Stack

| Couche | Technologies |
|--------|----------------|
| Frontend | React, Vite, Tailwind, React Router, Axios, React Hook Form, Recharts, Socket.io-client |
| Backend | Node.js, Express, Mongoose, JWT, bcrypt, Multer, Cloudinary, Socket.io |
| Base | MongoDB |

## Rôles

- **Administrateur** — utilisateurs, supervision, statistiques
- **Agent logistique** — expéditions, remorques, incidents, documents
- **Client** — suivi, consultation, téléchargements

## Installation locale

### Prérequis

Node.js 18+, MongoDB

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Au démarrage, les utilisateurs de démo sont **créés automatiquement** s'ils n'existent pas encore (`SEED_ON_STARTUP=true` dans `.env`).

Pour tout réinitialiser manuellement : `npm run seed`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Application : [http://localhost:5173](http://localhost:5173)

### Comptes démo (après seed)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@expeditions.com | admin123 |
| Agent | agent@expeditions.com | agent123 |
| Client | client@expeditions.com | client123 |

## Docker

```bash
docker-compose up -d
```

Services : MongoDB (27017), API (5000), Frontend (5173)

## Structure Frontend

```
frontend/src/
├── pages/
│   ├── Auth/          Login, Register, ForgotPassword
│   ├── Dashboard/
│   ├── Shipments/     Liste, détails
│   ├── Trailers/
│   ├── Incidents/
│   ├── Documents/
│   ├── Client/        Tracking temps réel
│   ├── Users/
│   └── Profile/
├── components/        Sidebar, Navbar, Layout, Modal…
├── services/          authService, shipmentService…
├── context/           AuthContext
└── hooks/             usePagination
```

## Structure Backend

```
backend/
├── controllers/
├── routes/
├── models/            User, Trailer, Shipment, ShipmentTracking, Incident, Document
├── middleware/        auth, roles, errorHandler, asyncHandler
├── services/          trackingService
└── utils/             pagination, upload, notifications
```

## API principales

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/register` | Inscription client |
| GET | `/api/shipments?page=1` | Expéditions (pagination) |
| GET | `/api/tracking` | Suivi client |
| POST | `/api/tracking/:shipmentId` | Ajouter point de suivi |
| GET | `/api/dashboard/stats` | KPI tableau de bord |

## Collections MongoDB

Voir [database/README.md](database/README.md)

## Variables d'environnement

Copier `backend/.env.example` vers `backend/.env` :

- `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`
- Cloudinary (optionnel) : `CLOUDINARY_*`
- SMTP (optionnel) : `SMTP_*`

## Licence

Projet académique / démonstration.
Voici les identifiants de démonstration (après node scripts/seed.js dans backend) :

URLs
Service	Adresse
Application (frontend)
http://localhost:5173
API (backend)
http://localhost:5000
Santé API
http://localhost:5000/api/health
Comptes
Rôle	Email	Mot de passe
Administrateur
admin@expeditions.com
admin123
Agent logistique
agent@expeditions.com
agent123
Client
client@expeditions.com

/////////////////////////////////////////////////////////////////////////////////////////////////////////////
Situation	Action
Premier démarrage (base vide)
Crée admin, agent, client + remorques + 1 expédition de démo
Démarrages suivants
Ne recrée que les comptes manquants (ne supprime rien)
Réinitialisation complète
npm run seed (efface et recrée tout)
Comptes créés automatiquement
Rôle	Email	Mot de passe
Admin
admin@expeditions.com
admin123
Agent
agent@expeditions.com
agent123
Client
client@expeditions.com
client123
Fichiers ajoutés
backend/seed/seedData.js — logique de seed (utilisateurs + démo)
backend/scripts/seed.js — script manuel (npm run seed)
backend/server.js — appelle le seed après la connexion MongoDB
Configuration (.env)
SEED_ON_STARTUP=true   # défaut : seed auto au démarrage
SEED_ON_STARTUP=false  # désactiver le seed auto
Relancez le backend : vous verrez dans la console les messages du type ✓ Utilisateur créé ou Tous les utilisateurs par défaut existent déjà, puis la liste des comptes.