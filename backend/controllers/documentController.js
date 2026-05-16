import Document from '../models/Document.js';
import Shipment from '../models/Shipment.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notifications.js';
import { uploadToCloud, deleteFromCloud } from '../utils/upload.js';

export const getDocuments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.shipment) filter.shipment = req.query.shipment;

    let documents = await Document.find(filter)
      .populate('shipment', 'numeroConteneur client')
      .populate('uploadePar', 'nom prenom')
      .sort('-createdAt');

    if (req.user.role === 'client') {
      const clientShipments = await Shipment.find({ client: req.user._id }).select('_id');
      const ids = clientShipments.map((s) => s._id.toString());
      documents = documents.filter((d) => ids.includes(d.shipment?._id?.toString()));
    }

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Fichier requis' });

    const uploaded = await uploadToCloud(req.file.path, 'documents');
    const doc = await Document.create({
      nom: req.body.nom || req.file.originalname,
      type: req.body.type,
      url: uploaded.url,
      publicId: uploaded.publicId,
      shipment: req.body.shipment,
      uploadePar: req.user._id,
      taille: req.file.size,
      mimeType: req.file.mimetype,
    });

    const populated = await Document.findById(doc._id)
      .populate('shipment')
      .populate('uploadePar', 'nom prenom');

    const shipment = await Shipment.findById(req.body.shipment).populate('client');
    if (shipment?.client) {
      await createNotification({
        destinataire: shipment.client._id,
        type: 'document_ajoute',
        titre: 'Nouveau document',
        message: `Un document a été ajouté à l'expédition ${shipment.numeroConteneur}.`,
        lien: `${process.env.CLIENT_URL}/documents`,
        email: shipment.client.email,
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document non trouvé' });
    await deleteFromCloud(doc.publicId);
    await doc.deleteOne();
    res.json({ message: 'Document supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
