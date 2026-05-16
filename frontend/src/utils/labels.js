export const ROLES = { admin: 'Administrateur', agent: 'Agent logistique', client: 'Client' };

export const TRAILER_TYPES = { normale: 'Normale', frigorifique: 'Frigorifique', bachee: 'Bâchée' };
export const TRAILER_ETATS = {
  bon_etat: 'Bon état',
  maintenance: 'Maintenance',
  endommagee: 'Endommagée',
};

export const SHIPMENT_TYPES = { import: 'Import', export: 'Export' };
export const SHIPMENT_MODES = { FTL: 'FTL (camion complet)', LTL: 'LTL (partiel)' };

export const STATUTS = {
  en_preparation: 'En préparation',
  chargee: 'Chargée',
  en_transit: 'En transit',
  en_douane: 'En douane',
  au_quai: 'Au quai',
  en_navire: 'En navire',
  arrivee_port: 'Arrivée au port',
  livree: 'Livrée',
};

export const STATUT_COLORS = {
  en_preparation: 'bg-slate-100 text-slate-700',
  chargee: 'bg-blue-100 text-blue-700',
  en_transit: 'bg-amber-100 text-amber-800',
  en_douane: 'bg-purple-100 text-purple-700',
  au_quai: 'bg-cyan-100 text-cyan-800',
  en_navire: 'bg-indigo-100 text-indigo-700',
  arrivee_port: 'bg-teal-100 text-teal-800',
  livree: 'bg-emerald-100 text-emerald-800',
};

export const INCIDENT_TYPES = { vol: 'Vol', dommage: 'Dommage', retard: 'Retard' };
export const RESOLUTION_ETATS = { ouvert: 'Ouvert', en_cours: 'En cours', resolu: 'Résolu' };
export const DOC_TYPES = {
  facture: 'Facture',
  bon_transport: 'Bon de transport',
  document_douanier: 'Document douanier',
  contrat: 'Contrat',
};
