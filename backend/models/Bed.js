const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema(
  {
    bedNumber: { type: String, required: true },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    ward: { type: String, default: 'General' },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance', 'reserved'],
      default: 'available',
    },
    type: {
      type: String,
      enum: ['general', 'icu', 'private', 'semi-private'],
      default: 'general',
    },
  },
  { timestamps: true }
);

// Unique bed number per department
bedSchema.index({ bedNumber: 1, department: 1 }, { unique: true });

module.exports = mongoose.model('Bed', bedSchema);
