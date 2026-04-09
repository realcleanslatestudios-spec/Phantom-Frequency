from fastapi import FastAPI, APIRouter, Request, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Stripe Payment Models
class OrderRequest(BaseModel):
    name: str
    email: str
    project_type: str
    description: str
    origin_url: str  # Frontend provides this

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    amount: float
    currency: str
    payment_status: str
    order_details: Dict
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# STRIPE PAYMENT ENDPOINTS

@api_router.post("/payments/create-checkout")
async def create_checkout(order: OrderRequest, request: Request):
    """Create a Stripe checkout session for ghostwriting services"""
    try:
        # Validate input
        if not order.name or not order.name.strip():
            raise HTTPException(status_code=400, detail="Name is required")
        if not order.email or not order.email.strip():
            raise HTTPException(status_code=400, detail="Email is required")
        if not order.project_type or not order.project_type.strip():
            raise HTTPException(status_code=400, detail="Project type is required")
        if not order.description or not order.description.strip():
            raise HTTPException(status_code=400, detail="Project description is required")
        if not order.origin_url or not order.origin_url.strip():
            raise HTTPException(status_code=400, detail="Origin URL is required")
        
        # Fixed price for ghostwriting services
        GHOSTWRITING_PRICE = 30.00
        
        # Get Stripe API key
        api_key = os.environ.get('STRIPE_API_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Initialize Stripe checkout
        host_url = order.origin_url
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
        
        # Build success and cancel URLs
        success_url = f"{host_url}/?payment=success&session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{host_url}/?payment=cancelled"
        
        # Prepare metadata
        metadata = {
            "name": order.name.strip(),
            "email": order.email.strip(),
            "project_type": order.project_type.strip(),
            "description": order.description.strip()[:500]  # Stripe has metadata limits
        }
        
        # Create checkout session
        checkout_request = CheckoutSessionRequest(
            amount=GHOSTWRITING_PRICE,
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata=metadata
        )
        
        session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Store payment transaction in database
        transaction = {
            "id": str(uuid.uuid4()),
            "session_id": session.session_id,
            "amount": GHOSTWRITING_PRICE,
            "currency": "usd",
            "payment_status": "pending",
            "stripe_status": "open",
            "order_details": {
                "name": order.name.strip(),
                "email": order.email.strip(),
                "project_type": order.project_type.strip(),
                "description": order.description.strip()
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.payment_transactions.insert_one(transaction)
        
        logging.info(f"Created checkout session {session.session_id} for {order.email}")
        
        return {
            "url": session.url,
            "session_id": session.session_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating checkout session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create checkout session: {str(e)}")


@api_router.get("/payments/status/{session_id}")
async def get_payment_status(session_id: str):
    """Get the status of a payment session"""
    try:
        # Get Stripe API key
        api_key = os.environ.get('STRIPE_API_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
        
        # Get checkout status from Stripe
        checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        
        # Update payment transaction in database
        transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        
        if transaction:
            current_status = transaction.get("payment_status")
            new_payment_status = checkout_status.payment_status
            
            # Only update if status has changed and not already paid
            if current_status != "paid":
                if new_payment_status == "paid":
                    # Payment successful
                    await db.payment_transactions.update_one(
                        {"session_id": session_id},
                        {
                            "$set": {
                                "payment_status": "paid",
                                "stripe_status": checkout_status.status,
                                "updated_at": datetime.now(timezone.utc).isoformat()
                            }
                        }
                    )
                elif checkout_status.status == "expired":
                    # Session expired without payment
                    await db.payment_transactions.update_one(
                        {"session_id": session_id},
                        {
                            "$set": {
                                "payment_status": "expired",
                                "stripe_status": checkout_status.status,
                                "updated_at": datetime.now(timezone.utc).isoformat()
                            }
                        }
                    )
                elif new_payment_status == "unpaid" and checkout_status.status == "complete":
                    # Payment failed
                    await db.payment_transactions.update_one(
                        {"session_id": session_id},
                        {
                            "$set": {
                                "payment_status": "failed",
                                "stripe_status": checkout_status.status,
                                "updated_at": datetime.now(timezone.utc).isoformat()
                            }
                        }
                    )
        
        return {
            "session_id": session_id,
            "status": checkout_status.status,
            "payment_status": checkout_status.payment_status,
            "amount_total": checkout_status.amount_total,
            "currency": checkout_status.currency,
            "metadata": checkout_status.metadata
        }
        
    except Exception as e:
        logging.error(f"Error getting payment status: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/payments/cancel/{session_id}")
async def cancel_payment(session_id: str):
    """Mark a payment as cancelled"""
    try:
        # Update transaction status to cancelled
        transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        
        if transaction and transaction.get("payment_status") == "pending":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {
                    "$set": {
                        "payment_status": "cancelled",
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            return {"status": "success", "message": "Payment cancelled"}
        
        return {"status": "already_processed", "message": "Payment already processed"}
        
    except Exception as e:
        logging.error(f"Error cancelling payment: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events"""
    try:
        # Get Stripe API key
        api_key = os.environ.get('STRIPE_API_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")
        
        # Get request body and signature
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
        
        # Handle webhook
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        # Update payment transaction if payment completed
        if webhook_response.event_type == "checkout.session.completed" and webhook_response.payment_status == "paid":
            transaction = await db.payment_transactions.find_one({"session_id": webhook_response.session_id}, {"_id": 0})
            
            if transaction and transaction.get("payment_status") != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": webhook_response.session_id},
                    {
                        "$set": {
                            "payment_status": "paid",
                            "updated_at": datetime.now(timezone.utc).isoformat()
                        }
                    }
                )
        
        return {"status": "success"}
        
    except Exception as e:
        logging.error(f"Error handling webhook: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
