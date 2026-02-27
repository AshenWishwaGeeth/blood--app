const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const authMiddleware = require('../middleware/authMiddleware');

// All donor routes are protected
router.use(authMiddleware);

// Check if user is a donor
router.use((req, res, next) => {
  if (req.user.role !== 'donor') {
    return res.status(403).json({ message: 'Access denied. Donor only route.' });
  }
  
  // Check if donor has blood type
  if (!req.user.blood_type) {
    return res.status(400).json({ message: 'Blood type not set for this donor' });
  }
  
  next();
});

router.get('/requests', donorController.getAvailableRequests);
router.post('/accept-request/:requestId', donorController.acceptRequest);
router.get('/donations', donorController.getDonations);

module.exports = router;