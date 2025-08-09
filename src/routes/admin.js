import express from 'express';
import Order from '../models/Order.js';
import { createObjectCsvWriter } from 'csv-writer';

const router = express.Router();

// Simple admin login (session-based)
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    req.session.admin = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Middleware to protect admin routes
function requireAdmin(req, res, next) {
  if (req.session.admin) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

// Get all orders with filters
router.get('/orders', requireAdmin, async (req, res) => {
  const { size, paymentStatus } = req.query;
  const filter = {};
  if (size) filter.size = size;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  const orders = await Order.find(filter);
  res.json(orders);
});

// Export orders to CSV
router.get('/export', requireAdmin, async (req, res) => {
  const orders = await Order.find();
  const csvWriter = createObjectCsvWriter({
    path: 'orders.csv',
    header: [
      { id: 'fullName', title: 'Full Name' },
      { id: 'email', title: 'Email' },
      { id: 'phone', title: 'Phone' },
      { id: 'size', title: 'Size' },
      { id: 'quantity', title: 'Quantity' },
      { id: 'address', title: 'Address' },
      { id: 'paymentStatus', title: 'Payment Status' },
      { id: 'createdAt', title: 'Created At' },
    ],
  });
  await csvWriter.writeRecords(orders.map(o => o.toObject()));
  res.download('orders.csv');
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

export default router;
