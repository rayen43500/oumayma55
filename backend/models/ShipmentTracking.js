import mongoose from 'mongoose';

const shipmentTrackingSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
      index: true,
    },
    statut: {
      type: String,
      enum: [
        'en_preparation',
        'chargee',
        'en_transit',
        'en_douane',
        'au_quai',
        'en_navire',
        'arrivee_port',
        'livree',
      ],
      required: true,
    },
    position: {
      lat: Number,
      lng: Number,
      adresse: String,
    },
    commentaire: String,
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('ShipmentTracking', shipmentTrackingSchema);
