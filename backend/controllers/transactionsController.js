const { configureCloudinary } = require('../config/cloudinary');

const useFileDB = !process.env.MONGO_URI;
let Transaction, readDB, writeDB;
if (!useFileDB) {
  Transaction = require('../models/Transaction');
} else {
  ({ readDB, writeDB } = require('../db'));
}

const cloudinary = configureCloudinary();

async function listTransactions(req, res) {
  try {
    const {
      start_date,
      end_date,
      category,
      merchant_id,
      flagged_only,
      min_amount,
      max_amount,
      source_type,
      payment_channel,
      limit = 100,
      offset = 0,
    } = req.query;
    if (!useFileDB) {
      const q = { user_id: req.user.id };
      if (flagged_only === 'true') q.flagged = true;
      if (category) q.category = category;
      if (merchant_id) q.merchant_id = merchant_id;
      if (source_type) q.source_type = source_type;
      if (payment_channel) q.payment_channel = payment_channel;
      if (min_amount) q.amount = { ...(q.amount || {}), $gte: parseFloat(min_amount) };
      if (max_amount) q.amount = { ...(q.amount || {}), $lte: parseFloat(max_amount) };
      if (start_date) q.date = { ...(q.date || {}), $gte: new Date(start_date) };
      if (end_date) q.date = { ...(q.date || {}), $lte: new Date(end_date) };

      const l = Math.min(1000, parseInt(limit));
      const o = parseInt(offset) || 0;
      const [transactions, total] = await Promise.all([
        Transaction.find(q).skip(o).limit(l).sort({ date: -1 }).lean(),
        Transaction.countDocuments(q),
      ]);

      res.json({ transactions, total, limit: l, offset: o });
    } else {
      const db = readDB();
      let tx = db.transactions.slice();
      if (flagged_only === 'true') tx = tx.filter((t) => t.flagged === true);
      if (category) tx = tx.filter((t) => t.category === category);
      if (merchant_id) tx = tx.filter((t) => String(t.merchant_id) === String(merchant_id));
      if (min_amount) tx = tx.filter((t) => t.amount >= parseFloat(min_amount));
      if (max_amount) tx = tx.filter((t) => t.amount <= parseFloat(max_amount));
      if (source_type) tx = tx.filter((t) => t.source_type === source_type);
      if (payment_channel) tx = tx.filter((t) => t.payment_channel === payment_channel);
      if (start_date) tx = tx.filter((t) => new Date(t.date) >= new Date(start_date));
      if (end_date) tx = tx.filter((t) => new Date(t.date) <= new Date(end_date));

      const total = tx.length;
      const l = Math.min(1000, parseInt(limit));
      const o = parseInt(offset) || 0;
      const page = tx.slice(o, o + l);

      res.json({ transactions: page, total, limit: l, offset: o });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getTransaction(req, res) {
  try {
    if (!useFileDB) {
      const t = await Transaction.findById(req.params.id).lean();
      if (!t) return res.status(404).json({ error: 'Transaction not found' });
      res.json(t);
    } else {
      const db = readDB();
      const t = db.transactions.find((x) => String(x.id) === String(req.params.id));
      if (!t) return res.status(404).json({ error: 'Transaction not found' });
      res.json(t);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getStats(req, res) {
  try {
    if (!useFileDB) {
      const q = { user_id: req.user.id };
      const tx = await Transaction.find(q).lean();
      const total_transactions = tx.length;
      const total_amount = tx.reduce((s, t) => s + (t.amount || 0), 0);
      const avg_amount = total_transactions ? total_amount / total_transactions : 0;
      const flagged_count = tx.filter((t) => t.flagged).length;
      const by_category = {};
      const by_payment_channel = {};
      const by_source_type = {};

      tx.forEach((t) => {
        by_category[t.category] = (by_category[t.category] || 0) + (t.amount || 0);
        by_payment_channel[t.payment_channel] = (by_payment_channel[t.payment_channel] || 0) + 1;
        by_source_type[t.source_type] = (by_source_type[t.source_type] || 0) + 1;
      });

      res.json({ total_transactions, total_amount, avg_amount, flagged_count, by_category, by_payment_channel, by_source_type });
    } else {
      const db = readDB();
      const tx = db.transactions;
      const total_transactions = tx.length;
      const total_amount = tx.reduce((s, t) => s + (t.amount || 0), 0);
      const avg_amount = total_transactions ? total_amount / total_transactions : 0;
      const flagged_count = tx.filter((t) => t.flagged).length;
      const by_category = {};
      const by_payment_channel = {};
      const by_source_type = {};

      tx.forEach((t) => {
        by_category[t.category] = (by_category[t.category] || 0) + (t.amount || 0);
        by_payment_channel[t.payment_channel] = (by_payment_channel[t.payment_channel] || 0) + 1;
        by_source_type[t.source_type] = (by_source_type[t.source_type] || 0) + 1;
      });

      res.json({ total_transactions, total_amount, avg_amount, flagged_count, by_category, by_payment_channel, by_source_type });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function createTransaction(req, res) {
  try {
    const { amount, date, category, merchant_id, source_type, payment_channel, notes } = req.body;
    let receipt_url = null;
    if (!useFileDB) {
      if (req.file && cloudinary) {
        const stream = cloudinary.uploader.upload_stream({ resource_type: 'image' }, async (error, result) => {
          if (error) console.error('Cloudinary upload error', error);
          if (result) receipt_url = result.secure_url;
          const tx = await Transaction.create({
            amount: amount ? parseFloat(amount) : 0,
            date: date ? new Date(date) : new Date(),
            category,
            merchant_id,
            source_type,
            payment_channel,
            notes,
            receipt_url,
            user_id: req.user.id,
          });
          res.status(201).json({ transaction: tx });
        });
        stream.end(req.file.buffer);
      } else {
        const tx = await Transaction.create({
          amount: amount ? parseFloat(amount) : 0,
          date: date ? new Date(date) : new Date(),
          category,
          merchant_id,
          source_type,
          payment_channel,
          notes,
          receipt_url,
          user_id: req.user.id,
        });
        res.status(201).json({ transaction: tx });
      }
    } else {
      const db = readDB();
      const tx = {
        id: db.transactions.length ? Math.max(...db.transactions.map((t) => t.id)) + 1 : 1,
        amount: amount ? parseFloat(amount) : 0,
        date: date ? new Date(date).toISOString() : new Date().toISOString(),
        category,
        merchant_id,
        source_type,
        payment_channel,
        notes,
        receipt_url: null,
        user_id: req.user.id,
        created_at: new Date().toISOString(),
      };
      db.transactions.push(tx);
      writeDB(db);
      res.status(201).json({ transaction: tx });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function confirmTransaction(req, res) {
  try {
    if (!useFileDB) {
      const t = await Transaction.findById(req.params.id);
      if (!t) return res.status(404).json({ error: 'Transaction not found' });
      const { confirmed, corrected_category, notes } = req.body;
      t.confirmed = confirmed;
      if (corrected_category) t.category = corrected_category;
      if (notes) t.notes = notes;
      await t.save();
      res.json({ transaction_id: t._id, confirmed, message: confirmed ? 'Transaction confirmed successfully' : 'Transaction rejected' });
    } else {
      const db = readDB();
      const t = db.transactions.find((x) => String(x.id) === String(req.params.id));
      if (!t) return res.status(404).json({ error: 'Transaction not found' });
      const { confirmed, corrected_category, notes } = req.body;
      t.confirmed = confirmed;
      if (corrected_category) t.category = corrected_category;
      if (notes) t.notes = notes;
      writeDB(db);
      res.json({ transaction_id: t.id, confirmed, message: confirmed ? 'Transaction confirmed successfully' : 'Transaction rejected' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  listTransactions,
  getTransaction,
  getStats,
  createTransaction,
  confirmTransaction,
};
