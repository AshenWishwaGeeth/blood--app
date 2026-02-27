const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Register route
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['donor', 'hospital'])
], authController.register);  // Make sure this is a function

// Login route
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], authController.login);  // Make sure this is a function

// Get profile route (protected)
router.get('/profile', authMiddleware, authController.getProfile);  // Make sure this is a function

module.exports = router;