const express = require('express');
const cors = require('cors'); // <-- ADDED CORS
const app = express();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); 

// SECURITY: Tell your server to ONLY accept requests from your specific GitHub Pages website
app.use(cors({
    origin: 'https://yevinb.github.io'
}));

app.use(express.json()); 

app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
        return res.status(400).json({ error: "Invalid amount." });
    }

    const amountInPence = Math.round(amount * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPence,
      currency: 'gbp', 
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });

  } catch (error) {
    console.error("Stripe Server Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
