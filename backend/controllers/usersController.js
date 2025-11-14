const { configureCloudinary } = require('../config/cloudinary');
const useFileDB = !process.env.MONGO_URI;
let User, readDB, writeDB;
if (!useFileDB) {
  User = require('../models/User');
} else {
  ({ readDB, writeDB } = require('../db'));
}
const cloudinary = configureCloudinary();

// Default avatar URL if user hasn't uploaded one
function defaultAvatarForName(name) {
  const base = process.env.DEFAULT_AVATAR_URL;
  if (base) return base;
  const display = name ? encodeURIComponent(name) : 'User';
  return `https://ui-avatars.com/api/?name=${display}&background=0D8ABC&color=fff`;
}

async function getMe(req, res) {
  try {
    if (!useFileDB) {
      const user = await User.findById(req.user.id).lean();
      if (!user) return res.status(404).json({ error: 'User not found' });
      delete user.password;
      // ensure avatar_url present
      user.avatar_url = user.avatar_url || defaultAvatarForName(user.name);
      res.json(user);
    } else {
      const db = readDB();
      const user = db.users.find((u) => String(u.id) === String(req.user.id));
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { password, ...publicUser } = user;
      publicUser.avatar_url = publicUser.avatar_url || defaultAvatarForName(publicUser.name);
      res.json(publicUser);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function updateMe(req, res) {
  try {
    const { name, phone, personal_category_set } = req.body;
    if (!useFileDB) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      if (name) user.name = name;
      if (phone) user.phone = phone;
      if (personal_category_set) user.personal_category_set = personal_category_set;
      await user.save();
      const u = user.toObject();
      delete u.password;
      u.avatar_url = u.avatar_url || defaultAvatarForName(u.name);
      res.json(u);
    } else {
      const db = readDB();
      const user = db.users.find((u) => String(u.id) === String(req.user.id));
      if (!user) return res.status(404).json({ error: 'User not found' });
      if (name) user.name = name;
      if (phone) user.phone = phone;
      if (personal_category_set) user.personal_category_set = personal_category_set;
      writeDB(db);
      const { password, ...publicUser } = user;
      publicUser.avatar_url = publicUser.avatar_url || defaultAvatarForName(publicUser.name);
      res.json(publicUser);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// PATCH /me/avatar - update profile avatar (multipart: 'avatar')
async function updateAvatar(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No avatar file provided' });
    // Extra validation: ensure uploaded file is an image
    if (!req.file.mimetype || !req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ error: 'Avatar must be an image file (jpg, png, etc.)' });
    }

    if (!useFileDB) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (!cloudinary) return res.status(500).json({ error: 'Cloudinary not configured' });
      const stream = cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'avatars' }, async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error', error);
          return res.status(500).json({ error: 'Upload failed' });
        }
        user.avatar_url = result.secure_url;
        await user.save();
        const u = user.toObject();
        delete u.password;
        u.avatar_url = u.avatar_url || defaultAvatarForName(u.name);
        res.json(u);
      });
      return stream.end(req.file.buffer);
    } else {
      const db = readDB();
      const user = db.users.find((u) => String(u.id) === String(req.user.id));
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (!cloudinary) {
        // fallback: do not upload, but return error because updating avatar requires upload in this flow
        return res.status(500).json({ error: 'Cloudinary not configured' });
      }

      const stream = cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'avatars' }, async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error', error);
          return res.status(500).json({ error: 'Upload failed' });
        }
        user.avatar_url = result.secure_url;
        writeDB(db);
        const { password, ...publicUser } = user;
        publicUser.avatar_url = publicUser.avatar_url || defaultAvatarForName(publicUser.name);
        res.json(publicUser);
      });
      return stream.end(req.file.buffer);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function updateConsent(req, res) {
  try {
    if (!useFileDB) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { consent_gmail_ingest, consent_whatsapp_ingest, consent_upi_ingest, consent_sms_ingest } = req.body;
      if (typeof consent_gmail_ingest === 'boolean') user.consent_gmail_ingest = consent_gmail_ingest;
      if (typeof consent_whatsapp_ingest === 'boolean') user.consent_whatsapp_ingest = consent_whatsapp_ingest;
      if (typeof consent_upi_ingest === 'boolean') user.consent_upi_ingest = consent_upi_ingest;
      if (typeof consent_sms_ingest === 'boolean') user.consent_sms_ingest = consent_sms_ingest;
      await user.save();
      res.json({ message: 'Consent updated' });
    } else {
      const db = readDB();
      const user = db.users.find((u) => String(u.id) === String(req.user.id));
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { consent_gmail_ingest, consent_whatsapp_ingest, consent_upi_ingest, consent_sms_ingest } = req.body;
      if (typeof consent_gmail_ingest === 'boolean') user.consent_gmail_ingest = consent_gmail_ingest;
      if (typeof consent_whatsapp_ingest === 'boolean') user.consent_whatsapp_ingest = consent_whatsapp_ingest;
      if (typeof consent_upi_ingest === 'boolean') user.consent_upi_ingest = consent_upi_ingest;
      if (typeof consent_sms_ingest === 'boolean') user.consent_sms_ingest = consent_sms_ingest;
      writeDB(db);
      res.json({ message: 'Consent updated' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  getMe,
  updateMe,
  updateConsent,
  updateAvatar,
};
