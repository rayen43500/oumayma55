import Trailer from '../models/Trailer.js';

export const getTrailers = async (req, res) => {
  try {
    const { search, type, etat, disponibilite } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (etat) filter.etat = etat;
    if (disponibilite !== undefined) filter.disponibilite = disponibilite === 'true';
    if (search) {
      filter.$or = [
        { numeroRemorque: new RegExp(search, 'i') },
        { immatriculation: new RegExp(search, 'i') },
      ];
    }
    const trailers = await Trailer.find(filter).sort('-createdAt');
    res.json(trailers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTrailer = async (req, res) => {
  try {
    const trailer = await Trailer.findById(req.params.id);
    if (!trailer) return res.status(404).json({ message: 'Remorque non trouvée' });
    res.json(trailer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTrailer = async (req, res) => {
  try {
    const trailer = await Trailer.create(req.body);
    res.status(201).json(trailer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTrailer = async (req, res) => {
  try {
    const trailer = await Trailer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!trailer) return res.status(404).json({ message: 'Remorque non trouvée' });
    res.json(trailer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTrailer = async (req, res) => {
  try {
    const trailer = await Trailer.findByIdAndDelete(req.params.id);
    if (!trailer) return res.status(404).json({ message: 'Remorque non trouvée' });
    res.json({ message: 'Remorque supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
