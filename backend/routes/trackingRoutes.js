import express from 'express';
import { getTracking, addTracking, getClientTracking } from '../controllers/trackingController.js';
import { protect } from '../middleware/auth.js';
import { isAgentOrAdmin } from '../middleware/roles.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(protect);
router.get('/', asyncHandler(getClientTracking));
router.get('/:shipmentId', asyncHandler(getTracking));
router.post('/:shipmentId', isAgentOrAdmin, asyncHandler(addTracking));

export default router;
