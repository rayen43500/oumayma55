import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    prenom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    telephone: { type: String, trim: true },
    motDePasse: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ['admin', 'agent', 'client'],
      default: 'client',
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('motDePasse')) return next();
  this.motDePasse = await bcrypt.hash(this.motDePasse, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.motDePasse);
};

export default mongoose.model('User', userSchema);
