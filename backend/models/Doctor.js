const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    email: { type: String },
    phone: { type: String },
    experienceYears: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    maxPatientsPerDay: { type: Number, default: 20 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
