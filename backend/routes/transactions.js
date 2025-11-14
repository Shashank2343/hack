const express = require('express');
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');
const transactionsController = require('../controllers/transactionsController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Routes: controllers handle logic; routes only wire middleware + handlers
router.get('/', requireAuth, transactionsController.listTransactions);
router.get('/stats', requireAuth, transactionsController.getStats);
router.get('/:id', requireAuth, transactionsController.getTransaction);
router.post('/', requireAuth, upload.single('receipt'), transactionsController.createTransaction);
router.post('/:id/confirm', requireAuth, transactionsController.confirmTransaction);

module.exports = router;
