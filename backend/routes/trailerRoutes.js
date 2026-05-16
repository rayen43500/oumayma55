import express from 'express';
import {
  getTrailers,
  getTrailer,
  createTrailer,
  updateTrailer,
  deleteTrailer,
} from '../controllers/trailerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router
  .route('/')
  .get(getTrailers)
  .post(authorize('admin', 'agent'), createTrailer);
router
  .route('/:id')
  .get(getTrailer)
  .put(authorize('admin', 'agent'), updateTrailer)
  .delete(authorize('admin'), deleteTrailer);

export default router;
