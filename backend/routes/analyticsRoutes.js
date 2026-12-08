const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAdmissionTrends,
  getDoctorAnalytics,
  getBedOccupancy,
  getDepartmentPerformance,
  getPatientDemographics,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/admissions', getAdmissionTrends);
router.get('/doctors', getDoctorAnalytics);
router.get('/beds', getBedOccupancy);
router.get('/departments', getDepartmentPerformance);
router.get('/patient-demographics', getPatientDemographics);

module.exports = router;
