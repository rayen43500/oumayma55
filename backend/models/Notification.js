import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    destinataire: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'changement_statut',
        'nouvelle_expedition',
        'incident',
        'document_ajoute',
        'systeme',
      ],
      required: true,
    },
    titre: { type: String, required: true },
    message: { type: String, required: true },
    lien: String,
    lue: { type: Boolean, default: false },
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
