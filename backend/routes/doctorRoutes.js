const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  toggleAvailability,
} = require('../controllers/doctorController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getDoctors).post(createDoctor);
router.route('/:id').get(getDoctor).put(updateDoctor).delete(deleteDoctor);
router.patch('/:id/toggle', toggleAvailability);

module.exports = router;
