import express from 'express';
import {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  updateResolution,
  addComment,
} from '../controllers/incidentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../utils/upload.js';

const router = express.Router();

router.use(protect);
router.get('/', getIncidents);
router.get('/:id', getIncident);
router.post(
  '/',
  authorize('admin', 'agent'),
  upload.array('photos', 5),
  createIncident
);
router.put('/:id', authorize('admin', 'agent'), updateIncident);
router.patch('/:id/resolution', authorize('admin', 'agent'), updateResolution);
router.post('/:id/comments', addComment);

export default router;
