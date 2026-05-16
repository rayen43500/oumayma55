import ShipmentTracking from '../models/ShipmentTracking.js';
import Shipment from '../models/Shipment.js';

export const addTrackingEntry = async ({
  shipmentId,
  statut,
  position,
  commentaire,
  auteur,
}) => {
  const entry = await ShipmentTracking.create({
    shipmentId,
    statut,
    position,
    commentaire,
    auteur,
  });

  await Shipment.findByIdAndUpdate(shipmentId, {
    statut,
    ...(position && { localisation: position }),
    $push: {
      historiqueStatuts: {
        statut,
        date: new Date(),
        commentaire,
        auteur,
      },
    },
  });

  return entry;
};

export const getTrackingHistory = (shipmentId) =>
  ShipmentTracking.find({ shipmentId })
    .populate('auteur', 'nom prenom')
    .sort('-createdAt');
