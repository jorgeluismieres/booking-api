
import { Router } from 'express';
import {
  getCities,
  createCity,
  updateCity,
  deleteCity,
} from '../controllers/cities.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// GET /cities (público)
router.get('/', getCities);

// POST, PUT, DELETE /cities (privados)
router.post('/', authMiddleware, createCity);
router.put('/:id', authMiddleware, updateCity);
router.delete('/:id', authMiddleware, deleteCity);
