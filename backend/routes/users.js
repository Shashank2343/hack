const express = require('express');
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');
const usersController = require('../controllers/usersController');

const router = express.Router();
const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
	fileFilter: (req, file, cb) => {
		if (!file.mimetype || !file.mimetype.startsWith('image/')) {
			return cb(new Error('Only image files are allowed for avatar'), false);
		}
		cb(null, true);
	},
});

// Note: routes use 'getme' and 'updateme' naming in this codebase
router.get('/getme', requireAuth, usersController.getMe);
router.patch('/updateme', requireAuth, usersController.updateMe);
router.patch('/me/updateconsent', requireAuth, usersController.updateConsent);

// Update avatar: accepts multipart form data with file field 'avatar'
router.patch('/me/avatar', requireAuth, upload.single('avatar'), usersController.updateAvatar);

module.exports = router;
