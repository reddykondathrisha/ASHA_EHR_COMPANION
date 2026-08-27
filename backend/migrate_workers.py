"""
MongoDB Worker Migration Script
--------------------------------
Migrates existing Worker documents in the 'users' collection of 'asha_ehr':
1. Copies 'name' -> 'fullName' if 'fullName' is missing.
2. Copies 'mobileNumber' -> 'phone' if 'phone' is missing.
3. Sets 'updatedAt' timestamp if missing.
4. Unsets redundant fields 'name' and 'mobileNumber' from all documents.
"""

import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()
script_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(script_dir, ".env"))

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")


def migrate_workers():
    print("Connecting to MongoDB for Worker Schema Migration...")
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db = client["asha_ehr"]
    users_collection = db["users"]

    workers = list(users_collection.find({}))
    print(f"Found {len(workers)} documents in 'users' collection.")

    migrated_count = 0
    cleaned_count = 0

    for doc in workers:
        doc_id = doc["_id"]
        updates = {}
        unsets = {}

        # 1. Copy 'name' -> 'fullName' if 'fullName' is missing
        if "name" in doc:
            if not doc.get("fullName"):
                updates["fullName"] = str(doc["name"]).strip()
            unsets["name"] = ""

        # 2. Copy 'mobileNumber' -> 'phone' if 'phone' is missing, or set default
        if not doc.get("phone"):
            if doc.get("mobileNumber"):
                updates["phone"] = str(doc["mobileNumber"]).strip()
            else:
                updates["phone"] = "+91-9876543210"
        if "mobileNumber" in doc:
            unsets["mobileNumber"] = ""

        # 3. Set 'updatedAt' if missing
        if not doc.get("updatedAt"):
            updates["updatedAt"] = doc.get("createdAt") or datetime.utcnow().isoformat()

        update_query = {}
        if updates:
            update_query["$set"] = updates
        if unsets:
            update_query["$unset"] = unsets

        if update_query:
            users_collection.update_one({"_id": doc_id}, update_query)
            migrated_count += 1
            if unsets:
                cleaned_count += 1

    print(f"Migration completed cleanly!")
    print(f"  - Documents updated/migrated: {migrated_count}")
    print(f"  - Documents cleaned of redundant fields ('name', 'mobileNumber'): {cleaned_count}")


if __name__ == "__main__":
    migrate_workers()
