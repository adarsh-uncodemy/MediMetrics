const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    contact: { type: String },
    address: { type: String },
    bloodGroup: { type: String },
    admissionDate: { type: Date, required: true, default: Date.now },
    dischargeDate: { type: Date },
    status: {
      type: String,
      enum: ['admitted', 'discharged', 'under-treatment', 'critical'],
      default: 'admitted',
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    bed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bed',
    },
    diagnosis: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
