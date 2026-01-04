import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect } from '../utils/authUtils.js';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    const authResult = await protect(req);
    
    if (!authResult.success) {
      return res.status(401).json({
        success: false,
        message: authResult.error
      });
    }

    const cart = await Cart.findOne({ user: authResult.user._id })
      .populate('items.product', 'name price images discountPrice');

    if (!cart) {
      // Create empty cart if doesn't exist
      const newCart = await Cart.create({
        user: authResult.user._id,
        items: [],
        totalItems: 0,
        totalPrice: 0
      });
      
      return res.json({
        success: true,
        data: { cart: newCart }
      });
    }

    return res.json({
      success: true,
      data: { cart }
    });

  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get cart',
      error: error.message
    });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
export const addToCart = async (req, res) => {
  try {
    const authResult = await protect(req);
    
    if (!authResult.success) {
      return res.status(401).json({
        success: false,
        message: authResult.error
      });
    }

    const { productId, quantity = 1 } = req.body;

    // Get product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Not enough stock available'
      });
    }

    // Get or create cart
    let cart = await Cart.findOne({ user: authResult.user._id });
    
    if (!cart) {
      cart = await Cart.create({
        user: authResult.user._id,
        items: [],
        totalItems: 0,
        totalPrice: 0
      });
    }

    // Check if item already in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    const itemPrice = product.discountPrice || product.price;

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        price: itemPrice
      });
    }

    // Recalculate totals
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );

    cart.updatedAt = new Date();
    await cart.save();

    // Populate product details
    await cart.populate('items.product', 'name price images discountPrice');

    return res.json({
      success: true,
      message: 'Item added to cart',
      data: { cart }
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
// @access  Private
export const updateCartItem = async (req, res) => {
  try {
    const authResult = await protect(req);
    
    if (!authResult.success) {
      return res.status(401).json({
        success: false,
        message: authResult.error
      });
    }

    const { productId, quantity } = req.body;

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const cart = await Cart.findOne({ user: authResult.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Find item
    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Get product to check stock
    const product = await Product.findById(productId);
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Not enough stock available'
      });
    }

    // Update quantity
    cart.items[itemIndex].quantity = quantity;

    // Recalculate totals
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );

    cart.updatedAt = new Date();
    await cart.save();

    await cart.populate('items.product', 'name price images discountPrice');

    return res.json({
      success: true,
      message: 'Cart updated',
      data: { cart }
    });

  } catch (error) {
    console.error('Update cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update cart',
      error: error.message
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
// @access  Private
export const removeFromCart = async (req, res) => {
  try {
    const authResult = await protect(req);
    
    if (!authResult.success) {
      return res.status(401).json({
        success: false,
        message: authResult.error
      });
    }

    const { productId } = req.params;

    const cart = await Cart.findOne({ user: authResult.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Remove item
    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    // Recalculate totals
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );

    cart.updatedAt = new Date();
    await cart.save();

    await cart.populate('items.product', 'name price images discountPrice');

    return res.json({
      success: true,
      message: 'Item removed from cart',
      data: { cart }
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: error.message
    });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
export const clearCart = async (req, res) => {
  try {
    const authResult = await protect(req);
    
    if (!authResult.success) {
      return res.status(401).json({
        success: false,
        message: authResult.error
      });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: authResult.user._id },
      {
        items: [],
        totalItems: 0,
        totalPrice: 0,
        updatedAt: new Date()
      },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'Cart cleared',
      data: { cart }
    });

  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: error.message
    });
  }
};