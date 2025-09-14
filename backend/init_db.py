#!/usr/bin/env python3
"""
Initialize database with default admin user and sample data
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Database connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_admin_user():
    """Create default admin user"""
    existing_user = await db.users.find_one({"username": "admin"})
    if existing_user:
        print("Admin user already exists")
        return
    
    admin_user = {
        "id": "admin-user-001",
        "username": "admin",
        "email": "ankit@example.com",
        "password": pwd_context.hash("password"),
        "role": "admin",
        "created_at": "2025-01-14T10:00:00Z"
    }
    
    await db.users.insert_one(admin_user)
    print("✅ Admin user created (username: admin, password: password)")

async def create_sample_data():
    """Create sample social links and site settings"""
    
    # Create sample social links
    social_links = [
        {
            "id": "social-instagram-001",
            "platform": "instagram",
            "url": "https://www.instagram.com/ridhaysukhija",
            "is_active": True
        },
        {
            "id": "social-youtube-001", 
            "platform": "youtube",
            "url": "https://youtube.com/@ridhaysukhija",
            "is_active": True
        }
    ]
    
    for link in social_links:
        existing = await db.social_links.find_one({"platform": link["platform"]})
        if not existing:
            await db.social_links.insert_one(link)
            print(f"✅ Created {link['platform']} social link")
    
    # Create default site settings
    existing_settings = await db.site_settings.find_one()
    if not existing_settings:
        site_settings = {
            "id": "site-settings-001",
            "cover_image_url": "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=1200&h=400&fit=crop",
            "hero_headline": "Meet Ridhay Sukhija – Spreading Smiles & Joy!",
            "about_bio": "Ridhay is a bundle of joy bringing laughter, cuteness, and positively to everyone's feed. Managed with love by parents Ankit & Sakshi Sukhija, this journey is about creating memories and building Ridhay's future.",
            "updated_at": "2025-01-14T10:00:00Z"
        }
        await db.site_settings.insert_one(site_settings)
        print("✅ Created default site settings")

    # Create sample blog posts
    sample_blogs = [
        {
            "id": "blog-001",
            "title": "Ridhay's First Steps!",
            "content": "Today was such a special day! Ridhay took his very first steps and we couldn't be more proud. The joy on his face as he wobbled from the couch to daddy's arms was absolutely priceless. These are the moments that make our hearts full and remind us why we document this beautiful journey. Every milestone, no matter how small, is a celebration in our household!",
            "excerpt": "Our little bundle of joy reached a huge milestone today - his very first steps!",
            "image_url": "https://images.unsplash.com/photo-1519340333755-56e9c1d3611a?w=800&h=600&fit=crop",
            "is_active": True,
            "created_at": "2025-01-12T10:00:00Z",
            "updated_at": "2025-01-12T10:00:00Z"
        },
        {
            "id": "blog-002", 
            "title": "Family Photoshoot Adventures",
            "content": "Yesterday we had the most amazing family photoshoot! Ridhay was such a little model, giving us the biggest smiles and cutest poses. Working with family brands has been such a wonderful experience, and seeing Ridhay enjoy every moment makes it even better. We're so grateful for all the love and support from our amazing community!",
            "excerpt": "Behind the scenes of our latest family photoshoot with some incredible brands!",
            "image_url": "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&h=600&fit=crop",
            "is_active": True,
            "created_at": "2025-01-10T10:00:00Z",
            "updated_at": "2025-01-10T10:00:00Z"
        }
    ]
    
    for blog in sample_blogs:
        existing = await db.blogs.find_one({"id": blog["id"]})
        if not existing:
            await db.blogs.insert_one(blog)
            print(f"✅ Created sample blog: {blog['title']}")

    # Create sample affiliate
    sample_affiliates = [
        {
            "id": "affiliate-001",
            "brand_name": "Kids Fashion Co",
            "description": "Adorable, comfortable clothing perfect for active toddlers like Ridhay! Use code RIDHAY15 for 15% off your first order.",
            "logo_url": "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=200&h=200&fit=crop",
            "affiliate_link": "https://example.com/kids-fashion",
            "is_active": True,
            "clicks": 0,
            "created_at": "2025-01-14T10:00:00Z"
        }
    ]
    
    for affiliate in sample_affiliates:
        existing = await db.affiliates.find_one({"id": affiliate["id"]})
        if not existing:
            await db.affiliates.insert_one(affiliate)
            print(f"✅ Created sample affiliate: {affiliate['brand_name']}")

async def main():
    print("🚀 Initializing Ridhay's website database...")
    try:
        await create_admin_user()
        await create_sample_data()
        print("\n✅ Database initialization complete!")
        print("\n📝 Login Details:")
        print("   Username: admin")
        print("   Password: password")
        print("   Admin URL: /admin/login")
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(main())