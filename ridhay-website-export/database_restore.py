#!/usr/bin/env python3
"""
Database Restore Script for Ridhay's Website
Restores all collections from JSON backup files
"""
import asyncio
import json
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'ridhay_website')

client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

async def restore_collection(collection_name, backup_file):
    """Restore a collection from JSON backup file"""
    try:
        if not backup_file.exists():
            print(f"⚠️  Backup file not found: {backup_file}")
            return False
            
        with open(backup_file, 'r', encoding='utf-8') as f:
            documents = json.load(f)
        
        if not documents:
            print(f"⚠️  No documents found in {backup_file}")
            return True
            
        collection = db[collection_name]
        
        # Clear existing data (optional - comment out if you want to merge)
        await collection.delete_many({})
        
        # Insert documents
        if documents:
            await collection.insert_many(documents)
        
        print(f"✅ Restored {len(documents)} documents to {collection_name}")
        return True
        
    except Exception as e:
        print(f"❌ Error restoring {collection_name}: {e}")
        return False

async def main():
    print("🔄 Starting database restore...")
    
    backup_dir = Path('database_backup')
    if not backup_dir.exists():
        print(f"❌ Backup directory not found: {backup_dir}")
        return
    
    # Collections to restore
    collections = [
        'users',
        'blogs', 
        'affiliates',
        'contacts',
        'social_links',
        'site_settings',
        'advertisements'
    ]
    
    success_count = 0
    for collection in collections:
        backup_file = backup_dir / f"{collection}.json"
        if await restore_collection(collection, backup_file):
            success_count += 1
    
    print(f"\n✅ Database restore complete!")
    print(f"   Restored {success_count}/{len(collections)} collections")
    
    # Verify admin user exists
    admin_user = await db.users.find_one({"username": "admin"})
    if admin_user:
        print(f"✅ Admin user verified - Username: admin")
    else:
        print(f"⚠️  Admin user not found - you may need to create one")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(main())