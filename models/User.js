const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  pseudonym: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);