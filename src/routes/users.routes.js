
import { Router } from 'express';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  login,
} from '../controllers/users.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const router = Router();

// /users (GET privado, POST público)
router.get('/', authMiddleware, getUsers);
router.post('/', createUser);

// /users/:id (DELETE y PUT privados)
router.delete('/:id', authMiddleware, deleteUser);
router.put('/:id', authMiddleware, updateUser);

// /users/login (POST público)
router.post('/login', login);
