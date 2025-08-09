import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  size: { type: String, enum: ['S', 'M', 'L', 'XL', 'XXL'] },
  quantity: Number,
  address: String,
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Order', orderSchema);
