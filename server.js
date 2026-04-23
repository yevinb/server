const express = require('express');
const app = express();

// IMPORTANT: Replace the string below with your actual Stripe Secret Key (sk_test_...)
// Never share this key or commit it to a public GitHub repository.
const stripe = require('stripe')('sk_test_YOUR_ACTUAL_SECRET_KEY_HERE'); 

// 1. Serve your frontend HTML files from the "public" folder
app.use(express.static('public')); 

// 2. Allow the server to read JSON data sent from the frontend
app.use(express.json()); 

// 3. The Endpoint that the frontend calls to secure the payment
app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;
    
    // Basic security check: Ensure the cart isn't empty
    if (!amount || amount <= 0) {
        return res.status(400).json({ error: "Invalid amount." });
    }

    // Stripe expects amounts in the smallest currency unit (e.g., pence for GBP)
    // Example: £420.50 becomes 42050
    const amountInPence = Math.round(amount * 100);

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPence,
      currency: 'gbp', // Change this if you want to charge in USD or EUR
      
      // Note: If you have issues in older Stripe accounts, you might need to uncomment the line below:
      // payment_method_types: ['card'],
    });

    // Send the "Client Secret" back to the browser. 
    // The browser uses this to confirm the card charge directly with Stripe.
    res.send({
      clientSecret: paymentIntent.client_secret,
    });

  } catch (error) {
    console.error("Stripe Server Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// Start the server
const PORT = 4242;
app.listen(PORT, () => {
    console.log(`=============================================`);
    console.log(`✅ VALENCE QUARTZ Server is Running!`);
    console.log(`🌐 Go to: http://localhost:${PORT} in your browser`);
    console.log(`=============================================`);
});