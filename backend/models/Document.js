import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true },
    type: {
      type: String,
      enum: ['facture', 'bon_transport', 'document_douanier', 'contrat'],
      required: true,
    },
    url: { type: String, required: true },
    publicId: String,
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
    },
    uploadePar: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    taille: Number,
    mimeType: String,
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
