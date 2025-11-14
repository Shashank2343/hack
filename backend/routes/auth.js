const express = require('express');
const multer = require('multer');
const authController = require('../controllers/authController');

const router = express.Router();
const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
	fileFilter: (req, file, cb) => {
		if (!file.mimetype || !file.mimetype.startsWith('image/')) {
			return cb(new Error('Only image files are allowed for avatar'), false);
		}
		cb(null, true);
	},
});

// Accept `avatar` file during registration and forward to controller
router.post('/register', upload.single('avatar'), authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

module.exports = router;
