import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  getOrders,
  getOrderById,
  createOrder,
  cancelOrder
} from '../controllers/orderController.js';

const router = express.Router();

// All order routes require authentication
router.use(auth);

router.get('/', getOrders);
router.get('/:orderId', getOrderById);
router.post('/', createOrder);
router.delete('/:orderId', cancelOrder);

export default router;