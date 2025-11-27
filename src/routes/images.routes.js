
import { Router } from 'express';
import {
  listImages,
  createImage,
  deleteImage,
} from '../controllers/images.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// Todos los endpoints de imágenes son privados
router.get('/', authMiddleware, listImages);
router.post('/', authMiddleware, createImage);
router.delete('/:id', authMiddleware, deleteImage);
