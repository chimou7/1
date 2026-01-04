import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  checkInWishlist
} from '../controllers/wishlistController.js';

const router = express.Router();

// All wishlist routes require authentication
router.use(auth);

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:productId', removeFromWishlist);
router.get('/check/:productId', checkInWishlist);

export default router;