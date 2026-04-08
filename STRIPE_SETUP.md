# Stripe Payment Integration - Phantom Quill

## ✅ **Integration Complete!**

Your Phantom Quill website now uses **Stripe** for secure $30 ghostwriting service payments.

## 🔑 **API Key Configuration**

The Stripe test key is **already configured** in your backend:
- Located in: `/app/backend/.env`
- Key: `STRIPE_API_KEY=sk_test_emergent`

**No additional setup required!** The payment system is ready to use.

## 🎯 **How It Works**

### Customer Flow:
1. Customer clicks "Get Ghostwriting Services"
2. Fills out project form:
   - Name
   - Email
   - Project Type (dropdown)
   - Detailed description
3. Reviews order summary
4. Clicks "Pay with Stripe"
5. Redirected to Stripe's secure checkout page
6. Completes payment with credit/debit card
7. Redirected back to success page
8. Receives confirmation

### Backend Flow:
1. Frontend sends order details to `/api/payments/create-checkout`
2. Backend creates Stripe checkout session ($30.00 USD)
3. Order details stored in `payment_transactions` collection
4. Payment status: `pending`
5. After successful payment, Stripe redirects to success URL
6. Frontend polls `/api/payments/status/{session_id}`
7. Backend updates payment status to `paid`
8. Customer sees success message

## 📊 **Database Storage**

All orders are stored in MongoDB collection: `payment_transactions`

**Schema:**
```json
{
  "id": "uuid",
  "session_id": "stripe_session_id",
  "amount": 30.00,
  "currency": "usd",
  "payment_status": "pending|paid|failed",
  "order_details": {
    "name": "Customer Name",
    "email": "customer@email.com",
    "project_type": "screenplay|game-lore|character|custom|other",
    "description": "Project description"
  },
  "created_at": "2025-04-08T...",
  "updated_at": "2025-04-08T..."
}
```

## 🔍 **Viewing Orders**

### Option 1: MongoDB Database
```bash
# Connect to MongoDB
mongo mongodb://localhost:27017

# Switch to database
use test_database

# View all transactions
db.payment_transactions.find().pretty()

# View only paid orders
db.payment_transactions.find({"payment_status": "paid"}).pretty()
```

### Option 2: Stripe Dashboard
- Test mode transactions: https://dashboard.stripe.com/test/payments
- You'll see payment amount, customer email, and metadata

## 📋 **API Endpoints**

### Create Checkout Session
```
POST /api/payments/create-checkout
Body: {
  "name": "string",
  "email": "string", 
  "project_type": "string",
  "description": "string",
  "origin_url": "string"
}
Response: {
  "url": "stripe_checkout_url",
  "session_id": "session_id"
}
```

### Get Payment Status
```
GET /api/payments/status/{session_id}
Response: {
  "session_id": "string",
  "status": "string",
  "payment_status": "pending|paid|failed",
  "amount_total": number,
  "currency": "usd",
  "metadata": {}
}
```

### Stripe Webhook (for real-time updates)
```
POST /api/webhook/stripe
(Stripe sends this automatically)
```

## 🧪 **Testing**

The current setup uses Stripe's **test mode**:
- ✅ No real money is charged
- ✅ Use test card numbers
- ✅ Test successful and failed payments

### Test Card Numbers:
```
Success: 4242 4242 4242 4242
Decline: 4000 0000 0000 0002
3D Secure: 4000 0027 6000 3184

Expiry: Any future date (e.g., 12/34)
CVC: Any 3 digits
ZIP: Any 5 digits
```

## 🚀 **Going to Production**

When ready for real payments:

1. **Get Production Stripe Key:**
   - Log in to https://dashboard.stripe.com/
   - Switch from "Test mode" to "Live mode" (toggle in top right)
   - Go to "Developers" → "API Keys"
   - Copy the "Secret key" (starts with `sk_live_`)

2. **Update Backend:**
   ```bash
   # Edit /app/backend/.env
   STRIPE_API_KEY=sk_live_YOUR_PRODUCTION_KEY
   ```

3. **Restart Backend:**
   ```bash
   sudo supervisorctl restart backend
   ```

4. **Test:**
   - Try a small real payment
   - Verify it appears in Stripe dashboard
   - Refund the test payment if needed

## 💰 **Pricing**

Currently **fixed at $30.00 USD** for all ghostwriting services.

**To change the price:**
Edit `/app/backend/server.py`, line ~110:
```python
GHOSTWRITING_PRICE = 30.00  # Change this value
```

Then restart backend:
```bash
sudo supervisorctl restart backend
```

## 🔒 **Security Features**

✅ **Amount set on backend** - Frontend cannot manipulate price  
✅ **Stripe handles card data** - PCI compliance built-in  
✅ **Double-payment prevention** - Database checks prevent duplicate charges  
✅ **Metadata validation** - Order details verified before payment  
✅ **HTTPS required** - Secure communication enforced  

## 📧 **Email Notifications**

Currently, email confirmations are handled by Stripe's built-in receipts.

**To add custom emails:**
- Use SendGrid, Resend, or similar service
- Send email after payment status changes to "paid"
- Include order details from the transaction record

## 🐛 **Troubleshooting**

**"Payment not processing"**
- Check backend logs: `tail -f /var/log/supervisor/backend.*.log`
- Verify Stripe key in `/app/backend/.env`
- Ensure backend is running: `sudo supervisorctl status backend`

**"Order not showing in database"**
- Connect to MongoDB and check: `db.payment_transactions.find()`
- Verify MongoDB is running: `sudo supervisorctl status mongodb`

**"Stripe test cards not working"**
- Make sure you're using the test key (`sk_test_emergent`)
- Try different test card numbers from list above

## 📞 **Support**

- **Stripe Documentation:** https://stripe.com/docs
- **Stripe Dashboard:** https://dashboard.stripe.com/
- **Test Cards:** https://stripe.com/docs/testing

---

## 🌐 **Live Website**
https://official-phantom.preview.emergentagent.com

**Status:** ✅ Fully functional with Stripe test mode
