const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const authMiddleware = require('../middleware/authMiddleware');

// All hospital routes are protected and role-specific
router.use(authMiddleware);
router.use((req, res, next) => {
  if (req.user.role !== 'hospital') {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
});

router.post('/create-request', hospitalController.createRequest);
router.get('/requests', hospitalController.getRequests);
router.get('/donors', hospitalController.getDonors);

module.exports = router;