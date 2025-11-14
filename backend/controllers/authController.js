const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { configureCloudinary } = require('../config/cloudinary');

const useFileDB = !process.env.MONGO_URI;
let User, TokenModel, readDB, writeDB;
if (!useFileDB) {
  User = require('../models/User');
  TokenModel = require('../models/Token');
} else {
  ({ readDB, writeDB } = require('../db'));
}

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const TOKEN_EXP = '30m';
const cloudinary = configureCloudinary();

async function register(req, res) {
  try {
    const { email, password, name, user_type, phone, business_name, contact_person, gstin } = req.body;
    // Do not accept avatar as a URL string in the body — require multipart file upload
    if (req.body.avatar) {
      return res.status(400).json({ error: 'Avatar must be uploaded as a file (multipart/form-data) named "avatar" — do not send a URL.' });
    }
    if (!email || !password || !name || !user_type) return res.status(400).json({ error: 'Missing fields' });
    if (!useFileDB) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(409).json({ error: 'Email already exists' });

      const hashed = bcrypt.hashSync(password, 8);
      // If an avatar file is provided, upload to Cloudinary first
      if (req.file && cloudinary) {
        const stream = cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'avatars' }, async (error, result) => {
          if (error) console.error('Cloudinary upload error', error);
          const avatar_url = result ? result.secure_url : null;
          const user = await User.create({
            email,
            password: hashed,
            name,
            phone: phone || null,
            user_type,
            business_name: business_name || null,
            contact_person: contact_person || null,
            gstin: gstin || null,
            avatar_url,
          });

          const token = jwt.sign({ sub: user._id.toString(), user_type: user.user_type }, JWT_SECRET, { expiresIn: TOKEN_EXP });
          const expires_at = new Date(Date.now() + 30 * 60 * 1000);
          await TokenModel.create({ token, user_id: user._id, expires_at });

          res.status(201).json({ access_token: token, token_type: 'bearer', user_id: user._id, user_type: user.user_type });
        });
        return stream.end(req.file.buffer);
      }

      const user = await User.create({
        email,
        password: hashed,
        name,
        phone: phone || null,
        user_type,
        business_name: business_name || null,
        contact_person: contact_person || null,
        gstin: gstin || null,
      });

      const token = jwt.sign({ sub: user._id.toString(), user_type: user.user_type }, JWT_SECRET, { expiresIn: TOKEN_EXP });
      const expires_at = new Date(Date.now() + 30 * 60 * 1000);
      await TokenModel.create({ token, user_id: user._id, expires_at });

      res.status(201).json({ access_token: token, token_type: 'bearer', user_id: user._id, user_type: user.user_type });
    } else {
      const db = readDB();
      if (db.users.find((u) => u.email === email)) return res.status(409).json({ error: 'Email already exists' });
      const hashed = bcrypt.hashSync(password, 8);
      // For file DB path: allow avatar upload then persist avatar_url on the user
      const createAndPersist = async (avatar_url = null) => {
        const user = {
          id: db.users.length ? Math.max(...db.users.map((u) => u.id)) + 1 : 1,
          email,
          password: hashed,
          name,
          phone: phone || null,
          user_type,
          business_name: business_name || null,
          contact_person: contact_person || null,
          gstin: gstin || null,
          timezone: 'Asia/Kolkata',
          locale: 'en',
          currency: 'INR',
          budget_preferences: {},
          personal_category_set: ['Groceries', 'Food & Dining', 'Transport', 'Utilities', 'Entertainment'],
          consent_gmail_ingest: false,
          consent_whatsapp_ingest: false,
          consent_upi_ingest: false,
          consent_sms_ingest: false,
          avatar_url,
          is_active: true,
          created_at: new Date().toISOString(),
          last_active: new Date().toISOString(),
        };
        db.users.push(user);
        const token = jwt.sign({ sub: user.id, user_type: user.user_type }, JWT_SECRET, { expiresIn: TOKEN_EXP });
        db.activeTokens.push(token);
        writeDB(db);
        res.status(201).json({ access_token: token, token_type: 'bearer', user_id: user.id, user_type: user.user_type });
      };

      if (req.file && cloudinary) {
        const stream = cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'avatars' }, async (error, result) => {
          if (error) console.error('Cloudinary upload error', error);
          const avatar_url = result ? result.secure_url : null;
          await createAndPersist(avatar_url);
        });
        return stream.end(req.file.buffer);
      }

      await createAndPersist(null);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password, user_type } = req.body;
    if (!email || !password || !user_type) return res.status(400).json({ error: 'Missing fields' });
    if (!useFileDB) {
      const user = await User.findOne({ email, user_type });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });

      user.last_active = new Date();
      await user.save();

      const token = jwt.sign({ sub: user._id.toString(), user_type: user.user_type }, JWT_SECRET, { expiresIn: TOKEN_EXP });
      const expires_at = new Date(Date.now() + 30 * 60 * 1000);
      await TokenModel.create({ token, user_id: user._id, expires_at });

      res.json({ access_token: token, token_type: 'bearer', user_id: user._id, user_type: user.user_type });
    } else {
      const db = readDB();
      const user = db.users.find((u) => u.email === email && u.user_type === user_type);
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });

      user.last_active = new Date().toISOString();
      writeDB(db);

      const token = jwt.sign({ sub: user.id, user_type: user.user_type }, JWT_SECRET, { expiresIn: TOKEN_EXP });
      db.activeTokens.push(token);
      writeDB(db);

      res.json({ access_token: token, token_type: 'bearer', user_id: user.id, user_type: user.user_type });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function logout(req, res) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
    const token = auth.slice(7);
    if (!useFileDB) {
      await TokenModel.deleteOne({ token });
    } else {
      const db = readDB();
      db.activeTokens = db.activeTokens.filter((t) => t !== token);
      writeDB(db);
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  register,
  login,
  logout,
};
