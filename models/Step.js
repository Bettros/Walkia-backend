// en backend/models/Step.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const StepSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  count: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  // --- CAMPO NUEVO AÑADIDO ---
  lastUpdatedAt: {
    type: Date,
    default: Date.now
  }
});

StepSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Step', StepSchema);