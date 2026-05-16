import express from 'express';
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
} from '../controllers/documentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../utils/upload.js';

const router = express.Router();

router.use(protect);
router.get('/', getDocuments);
router.post(
  '/',
  authorize('admin', 'agent'),
  upload.single('fichier'),
  uploadDocument
);
router.delete('/:id', authorize('admin', 'agent'), deleteDocument);

export default router;
