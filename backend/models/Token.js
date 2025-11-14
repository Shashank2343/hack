const { Schema, model } = require('mongoose');

const TokenSchema = new Schema({
  token: { type: String, required: true, unique: true },
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  created_at: { type: Date, default: Date.now },
  expires_at: { type: Date },
});

module.exports = model('Token', TokenSchema);
