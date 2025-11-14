const { Schema, model } = require('mongoose');

const TransactionSchema = new Schema({
  amount: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  category: { type: String },
  merchant_id: { type: Schema.Types.Mixed },
  source_type: { type: String },
  payment_channel: { type: String },
  flagged: { type: Boolean, default: false },
  confirmed: { type: Boolean, default: false },
  notes: { type: String },
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  receipt_url: { type: String },
  created_at: { type: Date, default: Date.now },
});

module.exports = model('Transaction', TransactionSchema);
