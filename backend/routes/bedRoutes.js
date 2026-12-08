const express = require('express');
const router = express.Router();
const {
  getBeds,
  createBed,
  updateBed,
  deleteBed,
} = require('../controllers/bedController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getBeds).post(createBed);
router.route('/:id').put(updateBed).delete(deleteBed);

module.exports = router;
