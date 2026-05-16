import Shipment from '../models/Shipment.js';
import User from '../models/User.js';
import { getTrackingHistory, addTrackingEntry } from '../services/trackingService.js';
import { createNotification } from '../utils/notifications.js';
import { AppError } from '../middleware/errorHandler.js';

const STATUS_LABELS = {
  en_preparation: 'En préparation',
  chargee: 'Chargée',
  en_transit: 'En transit',
  en_douane: 'En douane',
  au_quai: 'Au quai',
  en_navire: 'En navire',
  arrivee_port: 'Arrivée au port',
  livree: 'Livrée',
};

const checkAccess = async (shipmentId, user) => {
  const shipment = await Shipment.findById(shipmentId);
  if (!shipment) throw new AppError('Expédition non trouvée', 404);
  if (user.role === 'client' && shipment.client.toString() !== user._id.toString()) {
    throw new AppError('Accès refusé', 403);
  }
  return shipment;
};

export const getTracking = async (req, res) => {
  await checkAccess(req.params.shipmentId, req.user);
  const history = await getTrackingHistory(req.params.shipmentId);
  res.json({ success: true, data: history });
};

export const addTracking = async (req, res) => {
  const { statut, commentaire, position } = req.body;
  const shipment = await checkAccess(req.params.shipmentId, req.user);

  const entry = await addTrackingEntry({
    shipmentId: req.params.shipmentId,
    statut,
    position,
    commentaire,
    auteur: req.user._id,
  });

  const client = await User.findById(shipment.client);
  if (client) {
    await createNotification({
      destinataire: client._id,
      type: 'changement_statut',
      titre: 'Mise à jour du suivi',
      message: `Expédition ${shipment.numeroConteneur}: ${STATUS_LABELS[statut]}`,
      lien: `${process.env.CLIENT_URL}/tracking/${shipment._id}`,
      email: client.email,
    });
  }

  const io = req.app.get('io');
  if (io) {
    io.to(shipment.client.toString()).emit('tracking_update', {
      shipmentId: shipment._id,
      entry,
    });
  }

  res.status(201).json({ success: true, data: entry });
};

export const getClientTracking = async (req, res) => {
  const filter = req.user.role === 'client' ? { client: req.user._id } : {};
  const shipments = await Shipment.find(filter)
    .select('numeroConteneur statut portDepart portArrivee dateExpedition')
    .sort('-updatedAt')
    .limit(50);

  const withHistory = await Promise.all(
    shipments.map(async (s) => {
      const history = await getTrackingHistory(s._id);
      return { shipment: s, history: history.slice(0, 5) };
    })
  );

  res.json({ success: true, data: withHistory });
};
