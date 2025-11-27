
import { Router } from 'express';
import {
  listHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
} from '../controllers/hotels.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// GET /hotels (público) con filtros y average
router.get('/', listHotels);

// GET /hotels/:id (público)
router.get('/:id', getHotelById);

// POST, PUT, DELETE /hotels (privados)
router.post('/', authMiddleware, createHotel);
router.put('/:id', authMiddleware, updateHotel);
router.delete('/:id', authMiddleware, deleteHotel);
