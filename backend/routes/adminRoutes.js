import { Router } from 'express';
import { getStats, getUsers, updateUser, deleteUser } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const r = Router();
r.use(protect, adminOnly);
r.get('/stats', getStats);
r.get('/users', getUsers);
r.put('/users/:id', updateUser);
r.delete('/users/:id', deleteUser);
export default r;
