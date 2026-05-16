import mongoose from 'mongoose';

const trailerSchema = new mongoose.Schema(
  {
    numeroRemorque: { type: String, required: true, unique: true },
    immatriculation: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ['normale', 'frigorifique', 'bachee'],
      required: true,
    },
    capacite: { type: Number, required: true },
    etat: {
      type: String,
      enum: ['bon_etat', 'maintenance', 'endommagee'],
      default: 'bon_etat',
    },
    disponibilite: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Trailer', trailerSchema);
