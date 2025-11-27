
import { Router } from 'express';
import {
  listBookings,
  createBooking,
  updateBooking,
  deleteBooking,
} from '../controllers/bookings.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// Todos los endpoints de bookings son privados
router.get('/', authMiddleware, listBookings);
router.post('/', authMiddleware, createBooking);
router.put('/:id', authMiddleware, updateBooking);
router.delete('/:id', authMiddleware, deleteBooking);
