# Event T-shirt Ordering Backend

## Requirements
- Node.js
- MongoDB
- Stripe or PayPal API keys

## Environment Variables
Create a `.env` file in this directory with the following:

```
MONGODB_URI=your_mongodb_connection_string
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
SESSION_SECRET=your_session_secret
```

## Scripts
- `npm run dev` — Start backend in development mode
- `npm start` — Start backend in production

## Deployment
- Deploy to Render or Heroku. Set environment variables in the dashboard.
