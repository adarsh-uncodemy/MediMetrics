const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Bed = require('../models/Bed');
const Department = require('../models/Department');

// @desc    Dashboard summary stats
// @route   GET /api/analytics/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalPatients,
      admittedPatients,
      totalDoctors,
      availableDoctors,
      totalBeds,
      occupiedBeds,
      departments,
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: 'admitted' }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isAvailable: true }),
      Bed.countDocuments(),
      Bed.countDocuments({ status: 'occupied' }),
      Department.countDocuments(),
    ]);

    const occupancyRate =
      totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(1) : 0;

    res.json({
      totalPatients,
      admittedPatients,
      totalDoctors,
      availableDoctors,
      totalBeds,
      occupiedBeds,
      availableBeds: totalBeds - occupiedBeds,
      occupancyRate: Number(occupancyRate),
      departments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Patient admission trends (last 30 days)
// @route   GET /api/analytics/admissions
exports.getAdmissionTrends = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await Patient.aggregate([
      {
        $match: {
          admissionDate: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$admissionDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(trends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Doctor availability analytics
// @route   GET /api/analytics/doctors
exports.getDoctorAnalytics = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('department', 'name code')
      .select('-__v');

    const bySpecialization = await Doctor.aggregate([
      {
        $group: {
          _id: '$specialization',
          total: { $sum: 1 },
          available: {
            $sum: { $cond: ['$isAvailable', 1, 0] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const byDepartment = await Doctor.aggregate([
      {
        $lookup: {
          from: 'departments',
          localField: 'department',
          foreignField: '_id',
          as: 'dept',
        },
      },
      { $unwind: '$dept' },
      {
        $group: {
          _id: '$dept.name',
          total: { $sum: 1 },
          available: {
            $sum: { $cond: ['$isAvailable', 1, 0] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({
      doctors,
      bySpecialization,
      byDepartment,
      summary: {
        total: doctors.length,
        available: doctors.filter((d) => d.isAvailable).length,
        unavailable: doctors.filter((d) => !d.isAvailable).length,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bed occupancy reports
// @route   GET /api/analytics/beds
exports.getBedOccupancy = async (req, res) => {
  try {
    const beds = await Bed.find().populate('department', 'name code');

    const byDepartment = await Bed.aggregate([
      {
        $lookup: {
          from: 'departments',
          localField: 'department',
          foreignField: '_id',
          as: 'dept',
        },
      },
      { $unwind: '$dept' },
      {
        $group: {
          _id: '$dept.name',
          total: { $sum: 1 },
          occupied: {
            $sum: { $cond: [{ $eq: ['$status', 'occupied'] }, 1, 0] },
          },
          available: {
            $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] },
          },
          maintenance: {
            $sum: { $cond: [{ $eq: ['$status', 'maintenance'] }, 1, 0] },
          },
        },
      },
      {
        $addFields: {
          occupancyRate: {
            $cond: [
              { $gt: ['$total', 0] },
              {
                $round: [
                  { $multiply: [{ $divide: ['$occupied', '$total'] }, 100] },
                  1,
                ],
              },
              0,
            ],
          },
        },
      },
      { $sort: { occupancyRate: -1 } },
    ]);

    const byType = await Bed.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: 1 },
          occupied: {
            $sum: { $cond: [{ $eq: ['$status', 'occupied'] }, 1, 0] },
          },
        },
      },
    ]);

    const byStatus = await Bed.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      beds,
      byDepartment,
      byType,
      byStatus,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Department-wise performance
// @route   GET /api/analytics/departments
exports.getDepartmentPerformance = async (req, res) => {
  try {
    const departments = await Department.find();

    const performance = await Promise.all(
      departments.map(async (dept) => {
        const [patientCount, admittedCount, doctorCount, bedStats] =
          await Promise.all([
            Patient.countDocuments({ department: dept._id }),
            Patient.countDocuments({
              department: dept._id,
              status: 'admitted',
            }),
            Doctor.countDocuments({ department: dept._id }),
            Bed.aggregate([
              { $match: { department: dept._id } },
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  occupied: {
                    $sum: {
                      $cond: [{ $eq: ['$status', 'occupied'] }, 1, 0],
                    },
                  },
                },
              },
            ]),
          ]);

        const beds = bedStats[0] || { total: 0, occupied: 0 };
        const occupancyRate =
          beds.total > 0
            ? Number(((beds.occupied / beds.total) * 100).toFixed(1))
            : 0;

        return {
          _id: dept._id,
          name: dept.name,
          code: dept.code,
          head: dept.head,
          totalPatients: patientCount,
          currentlyAdmitted: admittedCount,
          doctors: doctorCount,
          totalBeds: beds.total,
          occupiedBeds: beds.occupied,
          occupancyRate,
        };
      })
    );

    // Sort by currently admitted (busiest first)
    performance.sort((a, b) => b.currentlyAdmitted - a.currentlyAdmitted);

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Gender & age distribution of patients
// @route   GET /api/analytics/patient-demographics
exports.getPatientDemographics = async (req, res) => {
  try {
    const byGender = await Patient.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } },
    ]);

    const byAgeGroup = await Patient.aggregate([
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [0, 18, 35, 50, 65, 120],
          default: 'Unknown',
          output: { count: { $sum: 1 } },
        },
      },
    ]);

    const byStatus = await Patient.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({ byGender, byAgeGroup, byStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
