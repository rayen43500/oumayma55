import User from '../models/User.js';
import Trailer from '../models/Trailer.js';
import Shipment from '../models/Shipment.js';
import ShipmentTracking from '../models/ShipmentTracking.js';

export const DEFAULT_USERS = [
  {
    nom: 'Admin',
    prenom: 'Système',
    email: 'admin@expeditions.com',
    telephone: '+212600000001',
    motDePasse: 'admin123',
    role: 'admin',
  },
  {
    nom: 'Alami',
    prenom: 'Karim',
    email: 'agent@expeditions.com',
    telephone: '+212600000002',
    motDePasse: 'agent123',
    role: 'agent',
  },
  {
    nom: 'Benali',
    prenom: 'Sara',
    email: 'client@expeditions.com',
    telephone: '+212600000003',
    motDePasse: 'client123',
    role: 'client',
  },
];

const logAccounts = () => {
  console.log('Comptes disponibles :');
  console.log('  Admin  → admin@expeditions.com  / admin123');
  console.log('  Agent  → agent@expeditions.com  / agent123');
  console.log('  Client → client@expeditions.com / client123');
};

/** Crée les utilisateurs manquants (ne supprime pas les données existantes). */
export const seedUsers = async () => {
  let created = 0;
  for (const userData of DEFAULT_USERS) {
    const exists = await User.findOne({ email: userData.email });
    if (!exists) {
      await User.create(userData);
      created += 1;
      console.log(`  ✓ Utilisateur créé : ${userData.email} (${userData.role})`);
    }
  }
  if (created === 0) {
    console.log('  → Tous les utilisateurs par défaut existent déjà.');
  }
  return created;
};

/** Données de démo : remorques + 1 expédition (si collections vides). */
export const seedDemoData = async () => {
  const trailerCount = await Trailer.countDocuments();
  if (trailerCount > 0) return;

  const admin = await User.findOne({ email: 'admin@expeditions.com' });
  const agent = await User.findOne({ email: 'agent@expeditions.com' });
  const client = await User.findOne({ email: 'client@expeditions.com' });
  if (!admin || !agent || !client) return;

  const trailers = await Trailer.insertMany([
    {
      numeroRemorque: 'REM-001',
      immatriculation: '12345-A-1',
      type: 'frigorifique',
      capacite: 24,
      etat: 'bon_etat',
      disponibilite: true,
    },
    {
      numeroRemorque: 'REM-002',
      immatriculation: '67890-B-2',
      type: 'normale',
      capacite: 30,
      etat: 'bon_etat',
      disponibilite: true,
    },
    {
      numeroRemorque: 'REM-003',
      immatriculation: '11111-C-3',
      type: 'bachee',
      capacite: 28,
      etat: 'maintenance',
      disponibilite: false,
    },
  ]);

  const shipment = await Shipment.create({
    client: client._id,
    agent: agent._id,
    typeMarchandise: 'Électronique',
    numeroConteneur: 'CONT-2024-001',
    typeRemorque: 'normale',
    dateExpedition: new Date(),
    portDepart: 'Casablanca',
    portArrivee: 'Marseille',
    type: 'export',
    mode: 'FTL',
    statut: 'en_transit',
    historiqueStatuts: [
      { statut: 'en_preparation', date: new Date(Date.now() - 86400000 * 5) },
      { statut: 'chargee', date: new Date(Date.now() - 86400000 * 3) },
      { statut: 'en_transit', date: new Date() },
    ],
    remorque: trailers[1]._id,
  });

  await ShipmentTracking.create({
    shipmentId: shipment._id,
    statut: 'en_preparation',
    commentaire: 'Expédition créée',
    auteur: agent._id,
  });

  console.log('  ✓ Données de démo : 3 remorques, 1 expédition');
};

/**
 * @param {{ force?: boolean }} options
 * force=true → efface users/trailers/shipments puis réinsère tout
 */
export const runSeed = async ({ force = false } = {}) => {
  console.log('--- Seed base de données ---');

  if (force) {
    await Promise.all([
      User.deleteMany(),
      Trailer.deleteMany(),
      Shipment.deleteMany(),
      ShipmentTracking.deleteMany(),
    ]);
    console.log('  → Collections réinitialisées (mode force)');
    for (const userData of DEFAULT_USERS) {
      await User.create(userData);
      console.log(`  ✓ ${userData.email}`);
    }
    await seedDemoData();
    logAccounts();
    return;
  }

  await seedUsers();
  await seedDemoData();
  logAccounts();
};
