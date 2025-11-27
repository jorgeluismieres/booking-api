
import { Router } from 'express';
import {
  listReviews,
  createReview,
  updateReview,
  deleteReview,
} from '../controllers/reviews.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// GET /reviews (público, con filtros y paginación)
router.get('/', listReviews);

// POST, PUT, DELETE /reviews (privados)
router.post('/', authMiddleware, createReview);
router.put('/:id', authMiddleware, updateReview);
router.delete('/:id', authMiddleware, deleteReview);
