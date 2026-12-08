const Bed = require('../models/Bed');

exports.getBeds = async (req, res) => {
  try {
    const { status, department } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (department) filter.department = department;

    const beds = await Bed.find(filter)
      .populate('department', 'name code')
      .sort({ bedNumber: 1 });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    const populated = await Bed.findById(bed._id).populate(
      'department',
      'name code'
    );
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBed = async (req, res) => {
  try {
    const bed = await Bed.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('department', 'name code');
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    res.json(bed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBed = async (req, res) => {
  try {
    const bed = await Bed.findByIdAndDelete(req.params.id);
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    res.json({ message: 'Bed removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
