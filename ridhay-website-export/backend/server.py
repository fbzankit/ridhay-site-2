from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "ridhay_secret_key_2025"
ALGORITHM = "HS256"

# Create the main app without a prefix
app = FastAPI(title="Ridhay Sukhija Profile Website API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# --- MODELS ---

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    role: str = "admin"  # admin, content_manager
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: str = "admin"

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class Blog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    excerpt: str
    image_url: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogCreate(BaseModel):
    title: str
    content: str
    excerpt: str
    image_url: Optional[str] = None

class BlogUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    excerpt: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

class Affiliate(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    brand_name: str
    description: str
    logo_url: str
    affiliate_link: str
    is_active: bool = True
    clicks: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AffiliateCreate(BaseModel):
    brand_name: str
    description: str
    logo_url: str
    affiliate_link: str

class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    message: str

class SocialLink(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str  # instagram, youtube, etc.
    url: str
    is_active: bool = True

class SocialLinkCreate(BaseModel):
    platform: str
    url: str

class SiteSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    cover_image_url: str
    hero_headline: str
    about_bio: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SiteSettingsUpdate(BaseModel):
    cover_image_url: Optional[str] = None
    hero_headline: Optional[str] = None
    about_bio: Optional[str] = None

class Advertisement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    type: str  # image, video, script
    content: str  # image_url, video_url, or script code
    link_url: Optional[str] = None
    placement: str  # homepage, sidebar, footer
    is_active: bool = True
    impressions: int = 0
    clicks: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdvertisementCreate(BaseModel):
    title: str
    type: str
    content: str
    link_url: Optional[str] = None
    placement: str

# --- AUTHENTICATION ---

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=24)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        user = await db.users.find_one({"username": username})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# --- AUTHENTICATION ROUTES ---

@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"$or": [{"username": user_data.username}, {"email": user_data.email}]})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict()
    user_dict["password"] = hashed_password
    user_obj = User(**{k: v for k, v in user_dict.items() if k != 'password'})
    
    await db.users.insert_one({**user_obj.dict(), "password": hashed_password})
    return user_obj

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"username": user_data.username})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# --- BLOG ROUTES ---

@api_router.get("/blogs", response_model=List[Blog])
async def get_blogs(active_only: bool = True):
    query = {"is_active": True} if active_only else {}
    blogs = await db.blogs.find(query).sort("created_at", -1).to_list(length=None)
    return [Blog(**blog) for blog in blogs]

@api_router.get("/blogs/{blog_id}", response_model=Blog)
async def get_blog(blog_id: str):
    blog = await db.blogs.find_one({"id": blog_id})
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    return Blog(**blog)

@api_router.post("/blogs", response_model=Blog)
async def create_blog(blog_data: BlogCreate, current_user: User = Depends(get_current_user)):
    blog_obj = Blog(**blog_data.dict())
    await db.blogs.insert_one(blog_obj.dict())
    return blog_obj

@api_router.put("/blogs/{blog_id}", response_model=Blog)
async def update_blog(blog_id: str, blog_data: BlogUpdate, current_user: User = Depends(get_current_user)):
    blog = await db.blogs.find_one({"id": blog_id})
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    
    update_data = {k: v for k, v in blog_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.blogs.update_one({"id": blog_id}, {"$set": update_data})
    updated_blog = await db.blogs.find_one({"id": blog_id})
    return Blog(**updated_blog)

@api_router.delete("/blogs/{blog_id}")
async def delete_blog(blog_id: str, current_user: User = Depends(get_current_user)):
    result = await db.blogs.delete_one({"id": blog_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {"message": "Blog deleted successfully"}

# --- AFFILIATE ROUTES ---

@api_router.get("/affiliates", response_model=List[Affiliate])
async def get_affiliates(active_only: bool = True):
    query = {"is_active": True} if active_only else {}
    affiliates = await db.affiliates.find(query).to_list(length=None)
    return [Affiliate(**affiliate) for affiliate in affiliates]

@api_router.post("/affiliates", response_model=Affiliate)
async def create_affiliate(affiliate_data: AffiliateCreate, current_user: User = Depends(get_current_user)):
    affiliate_obj = Affiliate(**affiliate_data.dict())
    await db.affiliates.insert_one(affiliate_obj.dict())
    return affiliate_obj

@api_router.put("/affiliates/{affiliate_id}", response_model=Affiliate)
async def update_affiliate(affiliate_id: str, affiliate_data: AffiliateCreate, current_user: User = Depends(get_current_user)):
    result = await db.affiliates.update_one({"id": affiliate_id}, {"$set": affiliate_data.dict()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Affiliate not found")
    updated_affiliate = await db.affiliates.find_one({"id": affiliate_id})
    return Affiliate(**updated_affiliate)

@api_router.delete("/affiliates/{affiliate_id}")
async def delete_affiliate(affiliate_id: str, current_user: User = Depends(get_current_user)):
    result = await db.affiliates.delete_one({"id": affiliate_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Affiliate not found")
    return {"message": "Affiliate deleted successfully"}

@api_router.post("/affiliates/{affiliate_id}/click")
async def track_affiliate_click(affiliate_id: str):
    await db.affiliates.update_one({"id": affiliate_id}, {"$inc": {"clicks": 1}})
    return {"message": "Click tracked"}

# --- CONTACT ROUTES ---

@api_router.get("/contacts", response_model=List[Contact])
async def get_contacts(current_user: User = Depends(get_current_user)):
    contacts = await db.contacts.find().sort("created_at", -1).to_list(length=None)
    return [Contact(**contact) for contact in contacts]

@api_router.post("/contacts", response_model=Contact)
async def create_contact(contact_data: ContactCreate):
    contact_obj = Contact(**contact_data.dict())
    await db.contacts.insert_one(contact_obj.dict())
    
    # Here you would send email notification to ankit@example.com
    # For now, we'll just store in database
    
    return contact_obj

@api_router.put("/contacts/{contact_id}/read")
async def mark_contact_read(contact_id: str, current_user: User = Depends(get_current_user)):
    result = await db.contacts.update_one({"id": contact_id}, {"$set": {"is_read": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"message": "Contact marked as read"}

# --- SOCIAL LINKS ROUTES ---

@api_router.get("/social-links", response_model=List[SocialLink])
async def get_social_links():
    links = await db.social_links.find({"is_active": True}).to_list(length=None)
    return [SocialLink(**link) for link in links]

@api_router.post("/social-links", response_model=SocialLink)
async def create_social_link(link_data: SocialLinkCreate, current_user: User = Depends(get_current_user)):
    link_obj = SocialLink(**link_data.dict())
    await db.social_links.insert_one(link_obj.dict())
    return link_obj

# --- SITE SETTINGS ROUTES ---

@api_router.get("/site-settings", response_model=SiteSettings)
async def get_site_settings():
    settings = await db.site_settings.find_one()
    if not settings:
        # Create default settings
        default_settings = SiteSettings(
            cover_image_url="https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=1200&h=400&fit=crop",
            hero_headline="Meet Ridhay Sukhija – Spreading Smiles & Joy!",
            about_bio="Ridhay is a bundle of joy bringing laughter, cuteness, and positivity to everyone's feed. Managed with love by parents Ankit & Sakshi Sukhija, this journey is about creating memories and building Ridhay's future."
        )
        await db.site_settings.insert_one(default_settings.dict())
        return default_settings
    return SiteSettings(**settings)

@api_router.put("/site-settings", response_model=SiteSettings)
async def update_site_settings(settings_data: SiteSettingsUpdate, current_user: User = Depends(get_current_user)):
    update_data = {k: v for k, v in settings_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.site_settings.update_one({}, {"$set": update_data}, upsert=True)
    updated_settings = await db.site_settings.find_one()
    return SiteSettings(**updated_settings)

# --- ADVERTISEMENT ROUTES ---

@api_router.get("/advertisements", response_model=List[Advertisement])
async def get_advertisements(placement: Optional[str] = None, active_only: bool = True):
    query = {}
    if active_only:
        query["is_active"] = True
    if placement:
        query["placement"] = placement
    
    ads = await db.advertisements.find(query).to_list(length=None)
    return [Advertisement(**ad) for ad in ads]

@api_router.post("/advertisements", response_model=Advertisement)
async def create_advertisement(ad_data: AdvertisementCreate, current_user: User = Depends(get_current_user)):
    ad_obj = Advertisement(**ad_data.dict())
    await db.advertisements.insert_one(ad_obj.dict())
    return ad_obj

# --- ANALYTICS ROUTES ---

@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(current_user: User = Depends(get_current_user)):
    # Get counts
    total_blogs = await db.blogs.count_documents({"is_active": True})
    total_affiliates = await db.affiliates.count_documents({"is_active": True})
    total_contacts = await db.contacts.count_documents({})
    unread_contacts = await db.contacts.count_documents({"is_read": False})
    
    # Get recent contacts
    recent_contacts = await db.contacts.find().sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "total_blogs": total_blogs,
        "total_affiliates": total_affiliates,
        "total_contacts": total_contacts,
        "unread_contacts": unread_contacts,
        "recent_contacts": [Contact(**contact) for contact in recent_contacts]
    }

# Test route
@api_router.get("/")
async def root():
    return {"message": "Ridhay Sukhija Profile Website API"}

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