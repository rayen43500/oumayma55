import mongoose from 'mongoose';

const STATUS_HISTORY = {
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
  date: { type: Date, default: Date.now },
  commentaire: String,
  auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
};

const shipmentSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    remorque: { type: mongoose.Schema.Types.ObjectId, ref: 'Trailer' },
    typeMarchandise: { type: String, required: true },
    numeroConteneur: { type: String, required: true, unique: true },
    typeRemorque: {
      type: String,
      enum: ['normale', 'frigorifique', 'bachee'],
    },
    dateExpedition: { type: Date, required: true },
    portDepart: { type: String, required: true },
    portArrivee: { type: String, required: true },
    type: { type: String, enum: ['import', 'export'], required: true },
    mode: { type: String, enum: ['FTL', 'LTL'], required: true },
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
      default: 'en_preparation',
    },
    historiqueStatuts: [STATUS_HISTORY],
    localisation: {
      lat: Number,
      lng: Number,
      adresse: String,
    },
  },
  { timestamps: true }
);

shipmentSchema.pre('save', function (next) {
  if (this.isNew) {
    this.historiqueStatuts = [
      { statut: 'en_preparation', date: new Date(), commentaire: 'Expédition créée' },
    ];
  }
  next();
});

export default mongoose.model('Shipment', shipmentSchema);
