import express from 'express';
import Order from '../models/Order.js';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create order and initiate payment
router.post('/', async (req, res) => {
  try {
    const { fullName, email, phone, size, quantity, address } = req.body;
    const order = new Order({ fullName, email, phone, size, quantity, address, paymentStatus: 'pending' });
    await order.save();

    // Create Stripe payment session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Event T-shirt (${size})` },
          unit_amount: 2000, // $20.00 per shirt
        },
        quantity,
      }],
      mode: 'payment',
      success_url: `${req.headers.origin}/success?orderId=${order._id}`,
      cancel_url: `${req.headers.origin}/`,
      metadata: { orderId: order._id.toString() },
    });

    res.json({ sessionId: session.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stripe webhook for payment status
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata.orderId;
    await Order.findByIdAndUpdate(orderId, { paymentStatus: 'paid' });
  }
  res.json({ received: true });
});

export default router;
