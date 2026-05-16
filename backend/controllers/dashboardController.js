import Shipment from '../models/Shipment.js';
import Incident from '../models/Incident.js';
import Trailer from '../models/Trailer.js';

const TERMINAL_STATUSES = ['livree'];
const ACTIVE_STATUSES = [
  'en_preparation',
  'chargee',
  'en_transit',
  'en_douane',
  'au_quai',
  'en_navire',
  'arrivee_port',
];

export const getStats = async (req, res) => {
  try {
    const shipmentFilter = {};
    if (req.user.role === 'client') shipmentFilter.client = req.user._id;
    if (req.user.role === 'agent') shipmentFilter.agent = req.user._id;

    const [
      totalExpeditions,
      enCours,
      terminees,
      totalIncidents,
      incidentsOuverts,
      remorquesDisponibles,
      remorquesTotal,
      parType,
      parStatut,
      parMois,
    ] = await Promise.all([
      Shipment.countDocuments(shipmentFilter),
      Shipment.countDocuments({ ...shipmentFilter, statut: { $in: ACTIVE_STATUSES } }),
      Shipment.countDocuments({ ...shipmentFilter, statut: { $in: TERMINAL_STATUSES } }),
      Incident.countDocuments(),
      Incident.countDocuments({ 'resolution.etat': { $ne: 'resolu' } }),
      Trailer.countDocuments({ disponibilite: true, etat: 'bon_etat' }),
      Trailer.countDocuments(),
      Shipment.aggregate([
        { $match: shipmentFilter },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Shipment.aggregate([
        { $match: shipmentFilter },
        { $group: { _id: '$statut', count: { $sum: 1 } } },
      ]),
      Shipment.aggregate([
        { $match: shipmentFilter },
        {
          $group: {
            _id: {
              year: { $year: '$dateExpedition' },
              month: { $month: '$dateExpedition' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    const tauxLivraison =
      totalExpeditions > 0 ? Math.round((terminees / totalExpeditions) * 100) : 0;
    const tauxDisponibilite =
      remorquesTotal > 0 ? Math.round((remorquesDisponibles / remorquesTotal) * 100) : 0;

    res.json({
      totalExpeditions,
      enCours,
      terminees,
      totalIncidents,
      incidentsOuverts,
      remorquesDisponibles,
      remorquesTotal,
      performances: {
        tauxLivraison,
        tauxDisponibiliteRemorques: tauxDisponibilite,
      },
      graphiques: {
        parType: parType.map((x) => ({ name: x._id, value: x.count })),
        parStatut: parStatut.map((x) => ({ name: x._id, value: x.count })),
        parMois: parMois.map((x) => ({
          name: `${x._id.month}/${x._id.year}`,
          value: x.count,
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
