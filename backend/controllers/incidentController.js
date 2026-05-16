import Incident from '../models/Incident.js';
import Shipment from '../models/Shipment.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notifications.js';
import { uploadToCloud } from '../utils/upload.js';

export const getIncidents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.shipment) filter.shipment = req.query.shipment;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.resolution) filter['resolution.etat'] = req.query.resolution;

    let incidents = await Incident.find(filter)
      .populate('shipment', 'numeroConteneur client statut')
      .populate('declarePar', 'nom prenom')
      .populate('commentaires.auteur', 'nom prenom')
      .sort('-createdAt');

    if (req.user.role === 'client') {
      const clientShipments = await Shipment.find({ client: req.user._id }).select('_id');
      const ids = clientShipments.map((s) => s._id.toString());
      incidents = incidents.filter((i) => ids.includes(i.shipment?._id?.toString()));
    }

    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getIncident = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('shipment')
      .populate('declarePar', 'nom prenom')
      .populate('commentaires.auteur', 'nom prenom');
    if (!incident) return res.status(404).json({ message: 'Incident non trouvé' });
    res.json(incident);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createIncident = async (req, res) => {
  try {
    const photos = [];
    if (req.files?.length) {
      for (const file of req.files) {
        const uploaded = await uploadToCloud(file.path, 'incidents');
        photos.push(uploaded);
      }
    }

    const incident = await Incident.create({
      ...req.body,
      photos,
      declarePar: req.user._id,
    });

    const populated = await Incident.findById(incident._id)
      .populate('shipment')
      .populate('declarePar', 'nom prenom');

    const shipment = await Shipment.findById(req.body.shipment).populate('client');
    if (shipment?.client) {
      await createNotification({
        destinataire: shipment.client._id,
        type: 'incident',
        titre: 'Incident déclaré',
        message: `Un incident (${req.body.type}) a été déclaré sur l'expédition ${shipment.numeroConteneur}.`,
        lien: `${process.env.CLIENT_URL}/incidents`,
        email: shipment.client.email,
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('shipment')
      .populate('declarePar', 'nom prenom');
    if (!incident) return res.status(404).json({ message: 'Incident non trouvé' });
    res.json(incident);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateResolution = async (req, res) => {
  try {
    const { etat, description } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident non trouvé' });

    incident.resolution = {
      etat,
      description,
      dateResolution: etat === 'resolu' ? new Date() : incident.resolution?.dateResolution,
    };
    await incident.save();

    const populated = await Incident.findById(incident._id)
      .populate('shipment')
      .populate('declarePar', 'nom prenom');
    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident non trouvé' });
    incident.commentaires.push({ auteur: req.user._id, texte: req.body.texte });
    await incident.save();
    const populated = await Incident.findById(incident._id)
      .populate('commentaires.auteur', 'nom prenom');
    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
