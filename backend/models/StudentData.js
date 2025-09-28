const mongoose = require('mongoose');

const studentDataSchema = new mongoose.Schema({
  batchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  data: {
    type: Array,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StudentData', studentDataSchema);
