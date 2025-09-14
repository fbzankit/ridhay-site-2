#!/usr/bin/env python3
"""
Database Export Script for Ridhay's Website
Exports all collections to JSON files for backup/migration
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
db_name = os.environ.get('DB_NAME', 'test_database')

client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

async def export_collection(collection_name, output_file):
    """Export a collection to JSON file"""
    try:
        collection = db[collection_name]
        documents = await collection.find().to_list(length=None)
        
        # Convert MongoDB ObjectIds to strings for JSON serialization
        for doc in documents:
            if '_id' in doc:
                doc['_id'] = str(doc['_id'])
        
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(documents, f, indent=2, default=str, ensure_ascii=False)
        
        print(f"✅ Exported {len(documents)} documents from {collection_name} to {output_file}")
        return True
    except Exception as e:
        print(f"❌ Error exporting {collection_name}: {e}")
        return False

async def main():
    print("🚀 Starting database export...")
    
    # Collections to export
    collections = [
        'users',
        'blogs', 
        'affiliates',
        'contacts',
        'social_links',
        'site_settings',
        'advertisements'
    ]
    
    export_dir = Path('database_backup')
    export_dir.mkdir(exist_ok=True)
    
    success_count = 0
    for collection in collections:
        output_file = export_dir / f"{collection}.json"
        if await export_collection(collection, output_file):
            success_count += 1
    
    # Create metadata file
    metadata = {
        "export_date": datetime.now().isoformat(),
        "database_name": db_name,
        "collections_exported": success_count,
        "total_collections": len(collections),
        "collections": collections
    }
    
    with open(export_dir / "export_metadata.json", 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\n✅ Database export complete!")
    print(f"   Exported {success_count}/{len(collections)} collections")
    print(f"   Files saved in: {export_dir.absolute()}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(main())