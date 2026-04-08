# PayPal Integration Setup Guide

## Overview
Your Phantom Quill website now includes an inline PayPal payment system. Customers can fill out a project form and pay $30 directly without being redirected to PayPal.me.

## 🔑 Getting Your PayPal Client ID

### Step 1: Access PayPal Developer Dashboard
1. Go to https://developer.paypal.com/
2. Click **Log in to Dashboard** (top right)
3. Sign in with your PayPal account (EricHendrickson95)

### Step 2: Create an App
1. Once logged in, click **Apps & Credentials** in the top menu
2. You'll see two tabs: **Sandbox** and **Live**
   - **Sandbox**: For testing (use fake money)
   - **Live**: For real payments (use this for production)

3. Click **Create App** button
4. Enter an App Name (e.g., "Phantom Quill Website")
5. Select **Merchant** as the app type
6. Click **Create App**

### Step 3: Get Your Client ID
1. After creating the app, you'll see your credentials:
   - **Client ID** - This is what you need!
   - **Secret** - Keep this private (not needed for frontend)

2. Copy the **Client ID**

### Step 4: Add Client ID to Your Website
1. Open the file: `/app/frontend/.env`
2. Replace `YOUR_PAYPAL_CLIENT_ID_HERE` with your actual Client ID:
   ```
   REACT_APP_PAYPAL_CLIENT_ID=AeXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   ```
3. Save the file
4. Restart the frontend:
   ```bash
   sudo supervisorctl restart frontend
   ```

## 🧪 Testing vs Live Mode

### Testing (Sandbox)
- Use the **Sandbox** Client ID
- PayPal will use test accounts
- No real money is charged
- Perfect for testing the flow

### Production (Live)
- Use the **Live** Client ID
- Real payments from real customers
- Real money goes to your PayPal account
- Use this when you're ready to go live!

## 📝 How It Works

1. Customer clicks "Get Ghostwriting Services"
2. A modal opens with a form to collect:
   - Name
   - Email
   - Project Type
   - Project Description
3. Customer clicks "Continue to Payment"
4. Order summary is shown
5. PayPal button appears
6. Customer pays $30
7. Payment is processed
8. Order details are sent to PayPal with the custom data
9. Success message is displayed
10. You receive the payment in your PayPal account

## 💡 Receiving Order Details

The order information (name, email, project type, description) is sent to PayPal in the `custom_id` field. You can:

1. **View in PayPal Dashboard:**
   - Go to https://www.paypal.com/
   - Check your transactions
   - View transaction details to see custom data

2. **Set up Email Notifications:**
   - PayPal can email you when you receive a payment
   - Configure in PayPal settings

3. **Optional Backend Integration:**
   - We can add a backend endpoint to save orders to MongoDB
   - This would store all order details in your database
   - Let me know if you want this feature!

## 🎨 Customization

The payment form matches your website's dark theme with:
- Cyan/blue accent colors
- Smooth animations
- Mobile-responsive design
- Professional PayPal buttons

## 🚀 Going Live Checklist

- [ ] Get PayPal Live Client ID
- [ ] Add Client ID to `.env` file
- [ ] Test with a real payment (you can refund it)
- [ ] Verify you receive payment in PayPal account
- [ ] Set up PayPal email notifications
- [ ] Test on mobile devices
- [ ] Announce to your community!

## ❓ Troubleshooting

**"PayPal buttons not showing"**
- Check that you've added the Client ID to `.env`
- Restart the frontend after updating `.env`
- Check browser console for errors

**"Payment not working in Sandbox mode"**
- Create a PayPal Sandbox buyer account
- Use sandbox credentials to test

**"Need to store order details in database"**
- Let me know and I can add a backend API to save orders to MongoDB

## 📞 Support

- Questions about PayPal integration: Check PayPal Developer docs
- Questions about the website: Check with me!
- Questions about payments: Join Discord or contact via email

---

**Current Status:** ✅ Integration complete! Just add your PayPal Client ID to start accepting payments.
