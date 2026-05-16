import Shipment from '../models/Shipment.js';
import Trailer from '../models/Trailer.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notifications.js';
import { addTrackingEntry } from '../services/trackingService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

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

const populateOpts = [
  { path: 'client', select: 'nom prenom email telephone' },
  { path: 'agent', select: 'nom prenom email' },
  { path: 'remorque' },
  { path: 'historiqueStatuts.auteur', select: 'nom prenom' },
];

const buildFilter = (req) => {
  const { search, type, mode, statut, client } = req.query;
  const filter = {};
  if (req.user.role === 'client') filter.client = req.user._id;
  if (req.user.role === 'agent') filter.agent = req.user._id;
  if (client && req.user.role !== 'client') filter.client = client;
  if (type) filter.type = type;
  if (mode) filter.mode = mode;
  if (statut) filter.statut = statut;
  if (search) {
    filter.$or = [
      { numeroConteneur: new RegExp(search, 'i') },
      { typeMarchandise: new RegExp(search, 'i') },
      { portDepart: new RegExp(search, 'i') },
      { portArrivee: new RegExp(search, 'i') },
    ];
  }
  return filter;
};

export const getShipments = async (req, res) => {
  try {
    const filter = buildFilter(req);
    const { page, limit, skip, sort } = getPagination(req.query);
    const [shipments, total] = await Promise.all([
      Shipment.find(filter).populate(populateOpts).sort(sort).skip(skip).limit(limit),
      Shipment.countDocuments(filter),
    ]);
    if (req.query.page) {
      return res.json(paginatedResponse(shipments, total, { page, limit }));
    }
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id).populate(populateOpts);
    if (!shipment) return res.status(404).json({ message: 'Expédition non trouvée' });
    if (req.user.role === 'client' && shipment.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    res.json(shipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createShipment = async (req, res) => {
  try {
    const data = { ...req.body, agent: req.body.agent || req.user._id };
    const shipment = await Shipment.create(data);
    const ShipmentTracking = (await import('../models/ShipmentTracking.js')).default;
    await ShipmentTracking.create({
      shipmentId: shipment._id,
      statut: 'en_preparation',
      commentaire: 'Expédition créée',
      auteur: req.user._id,
    });
    const populated = await Shipment.findById(shipment._id).populate(populateOpts);
    const client = await User.findById(shipment.client);
    if (client) {
      await createNotification({
        destinataire: client._id,
        type: 'nouvelle_expedition',
        titre: 'Nouvelle expédition',
        message: `Votre expédition ${shipment.numeroConteneur} a été créée.`,
        lien: `${process.env.CLIENT_URL}/shipments/${shipment._id}`,
        email: client.email,
      });
    }
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(populateOpts);
    if (!shipment) return res.status(404).json({ message: 'Expédition non trouvée' });
    res.json(shipment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    if (!shipment) return res.status(404).json({ message: 'Expédition non trouvée' });
    res.json({ message: 'Expédition supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const assignTrailer = async (req, res) => {
  try {
    const { remorqueId } = req.body;
    const trailer = await Trailer.findById(remorqueId);
    if (!trailer) return res.status(404).json({ message: 'Remorque non trouvée' });
    if (!trailer.disponibilite) {
      return res.status(400).json({ message: 'Remorque non disponible' });
    }
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ message: 'Expédition non trouvée' });

    if (shipment.remorque) {
      await Trailer.findByIdAndUpdate(shipment.remorque, { disponibilite: true });
    }

    shipment.remorque = remorqueId;
    trailer.disponibilite = false;
    await trailer.save();
    await shipment.save();

    const populated = await Shipment.findById(shipment._id).populate(populateOpts);
    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ message: 'Expédition non trouvée' });

    const oldStatut = shipment.statut;
    await addTrackingEntry({
      shipmentId: shipment._id,
      statut,
      commentaire,
      auteur: req.user._id,
    });

    if (statut === 'livree' && shipment.remorque) {
      await Trailer.findByIdAndUpdate(shipment.remorque, { disponibilite: true });
    }

    const populated = await Shipment.findById(shipment._id).populate(populateOpts);

    const client = await User.findById(shipment.client);
    if (client && oldStatut !== statut) {
      await createNotification({
        destinataire: client._id,
        type: 'changement_statut',
        titre: 'Mise à jour du statut',
        message: `Expédition ${shipment.numeroConteneur}: ${STATUS_LABELS[statut] || statut}`,
        lien: `${process.env.CLIENT_URL}/shipments/${shipment._id}`,
        email: client.email,
        metadata: { shipmentId: shipment._id, statut },
      });
    }

    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
