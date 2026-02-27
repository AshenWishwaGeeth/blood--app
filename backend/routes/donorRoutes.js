const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const authMiddleware = require('../middleware/authMiddleware');

// All donor routes are protected and role-specific
router.use(authMiddleware);
router.use((req, res, next) => {
  if (req.user.role !== 'donor') {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
});

router.get('/requests', donorController.getAvailableRequests);
router.post('/accept-request/:requestId', donorController.acceptRequest);
router.get('/donations', donorController.getDonations);

module.exports = router;