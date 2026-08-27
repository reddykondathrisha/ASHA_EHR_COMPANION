"""
ASHA EHR Companion - Create Admin Script
----------------------------------------
Standalone Python script to create the first administrator account in MongoDB.
"""

import os
import sys
from datetime import datetime
import bcrypt
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ConnectionFailure
from dotenv import load_dotenv

# -----------------------------------------------------------------------------
# 1. Load Environment Variables
# -----------------------------------------------------------------------------
# Load environment variables from .env in current directory or backend directory
load_dotenv()
script_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(script_dir, ".env"))
load_dotenv(os.path.join(script_dir, "backend", ".env"))

MONGO_URI = os.getenv("MONGO_URI")

# -----------------------------------------------------------------------------
# 2. Check for MONGO_URI
# -----------------------------------------------------------------------------
if not MONGO_URI:
    print("MONGO_URI not found in .env")
    sys.exit(1)


def create_admin():
    # -------------------------------------------------------------------------
    # 3. Connect to MongoDB
    # -------------------------------------------------------------------------
    try:
        # Establish connection to MongoDB using connection string from .env
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        
        # Ping server to confirm active database connection
        client.admin.command("ping")
        
        # Connect to 'asha_ehr' database and 'users' collection
        db = client["asha_ehr"]
        users_collection = db["users"]
    except (ConnectionFailure, PyMongoError) as e:
        print(f"MongoDB connection failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"An unexpected error occurred while connecting to MongoDB: {e}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # 4. Check if Admin Already Exists
    # -------------------------------------------------------------------------
    try:
        existing_admin = users_collection.find_one({"role": "admin"})
        if existing_admin:
            print("Admin account already exists.")
            sys.exit(0)
    except PyMongoError as e:
        print(f"Error querying database for existing admin: {e}")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # 5. Prompt for Administrator Details
    # -------------------------------------------------------------------------
    print("\n--- Create Administrator Account ---")
    try:
        full_name = input("Enter Full Name: ").strip()
        email = input("Enter Email: ").strip()
        password = input("Enter Password: ").strip()
    except (KeyboardInterrupt, EOFError):
        print("\nOperation cancelled.")
        sys.exit(1)

    if not full_name or not email or not password:
        print("Error: Full Name, Email, and Password cannot be empty.")
        sys.exit(1)

    # -------------------------------------------------------------------------
    # 6. Hash Password using bcrypt
    # -------------------------------------------------------------------------
    hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    # UTC Datetime string
    created_at = datetime.utcnow().isoformat()

    # -------------------------------------------------------------------------
    # 7. Construct Admin User Document
    # -------------------------------------------------------------------------
    admin_user = {
        "workerId": "ADM001",
        "fullName": full_name,
        "name": full_name,
        "email": email,
        "password": hashed_password,
        "role": "admin",
        "status": "active",
        "createdAt": created_at
    }

    # -------------------------------------------------------------------------
    # 8. Save Document to MongoDB
    # -------------------------------------------------------------------------
    try:
        users_collection.insert_one(admin_user)
        print("Administrator created successfully.")
    except PyMongoError as e:
        print(f"Failed to insert administrator into MongoDB: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"An unexpected error occurred during insertion: {e}")
        sys.exit(1)


if __name__ == "__main__":
    create_admin()
