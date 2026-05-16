import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
    },
    type: { type: String, enum: ['vol', 'dommage', 'retard'], required: true },
    description: { type: String, required: true },
    date: { type: Date, default: Date.now },
    photos: [{ url: String, publicId: String }],
    commentaires: [
      {
        auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        texte: String,
        date: { type: Date, default: Date.now },
      },
    ],
    resolution: {
      etat: {
        type: String,
        enum: ['ouvert', 'en_cours', 'resolu'],
        default: 'ouvert',
      },
      description: String,
      dateResolution: Date,
    },
    declarePar: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Incident', incidentSchema);
