const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/db');
const { configureCloudinary } = require('./config/cloudinary');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const txRoutes = require('./routes/transactions');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/transactions', txRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

async function start() {
	const PORT = process.env.PORT || 4000;
	const MONGO_URI = process.env.MONGO_URI;
	try {
		await connectDB(MONGO_URI);
		configureCloudinary();
		app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
	} catch (err) {
		console.error('Failed to start server:', err);
		process.exit(1);
	}
}

start();
