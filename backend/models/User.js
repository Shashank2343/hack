const { Schema, model } = require('mongoose');

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String },
  user_type: { type: String, required: true },
  business_name: { type: String },
  contact_person: { type: String },
  gstin: { type: String },
  timezone: { type: String, default: 'Asia/Kolkata' },
  locale: { type: String, default: 'en' },
  currency: { type: String, default: 'INR' },
  budget_preferences: { type: Schema.Types.Mixed, default: {} },
  personal_category_set: { type: [String], default: ['Groceries', 'Food & Dining', 'Transport', 'Utilities', 'Entertainment'] },
  consent_gmail_ingest: { type: Boolean, default: false },
  consent_whatsapp_ingest: { type: Boolean, default: false },
  consent_upi_ingest: { type: Boolean, default: false },
  consent_sms_ingest: { type: Boolean, default: false },
  avatar_url: { type: String },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  last_active: { type: Date, default: Date.now },
});

module.exports = model('User', UserSchema);
