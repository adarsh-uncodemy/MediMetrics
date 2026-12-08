const Patient = require('../models/Patient');
const Bed = require('../models/Bed');

// @desc    Get all patients
// @route   GET /api/patients
exports.getPatients = async (req, res) => {
  try {
    const { status, department, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const patients = await Patient.find(filter)
      .populate('department', 'name code')
      .populate('doctor', 'name specialization')
      .populate('bed', 'bedNumber ward type')
      .sort({ admissionDate: -1 });

    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
exports.getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('department', 'name code')
      .populate('doctor', 'name specialization')
      .populate('bed', 'bedNumber ward type');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create patient (admit)
// @route   POST /api/patients
exports.createPatient = async (req, res) => {
  try {
    const patient = await Patient.create(req.body);

    // Mark bed as occupied if assigned
    if (patient.bed) {
      await Bed.findByIdAndUpdate(patient.bed, { status: 'occupied' });
    }

    const populated = await Patient.findById(patient._id)
      .populate('department', 'name code')
      .populate('doctor', 'name specialization')
      .populate('bed', 'bedNumber ward type');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
exports.updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('department', 'name code')
      .populate('doctor', 'name specialization')
      .populate('bed', 'bedNumber ward type');

    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    // Handle discharge → free the bed
    if (req.body.status === 'discharged' && patient.bed) {
      await Bed.findByIdAndUpdate(patient.bed, { status: 'available' });
    }

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    if (patient.bed) {
      await Bed.findByIdAndUpdate(patient.bed, { status: 'available' });
    }

    await patient.deleteOne();
    res.json({ message: 'Patient removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
