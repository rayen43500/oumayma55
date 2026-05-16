import express from 'express';
import {
  getShipments,
  getShipment,
  createShipment,
  updateShipment,
  deleteShipment,
  assignTrailer,
  updateStatus,
} from '../controllers/shipmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router
  .route('/')
  .get(getShipments)
  .post(authorize('admin', 'agent'), createShipment);
router
  .route('/:id')
  .get(getShipment)
  .put(authorize('admin', 'agent'), updateShipment)
  .delete(authorize('admin'), deleteShipment);
router.patch('/:id/assign-trailer', authorize('admin', 'agent'), assignTrailer);
router.patch('/:id/status', authorize('admin', 'agent'), updateStatus);

export default router;
