"""
ASHA EHR Companion - Secure Admin Account Recovery Utility
----------------------------------------------------------
Standalone Python utility script to securely reset and recover the Administrator
account credentials (email & password) in MongoDB without affecting existing
system records, worker profiles, role hierarchy, or linked healthcare data.
"""

import os
import sys
import argparse
import bcrypt
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ConnectionFailure
from dotenv import load_dotenv

# -----------------------------------------------------------------------------
# 1. Load Environment Configuration
# -----------------------------------------------------------------------------
load_dotenv()
script_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(script_dir, ".env"))

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")


def reset_admin():
    """
    Locates the existing administrator account in MongoDB and updates
    only the email address and password hash using bcrypt. Preserves all
    existing metadata (_id, workerId, role, status, createdAt) and linked data.
    """
    parser = argparse.ArgumentParser(description="ASHA EHR Companion - Secure Admin Reset Utility")
    parser.add_argument("--name", type=str, help="New Admin Name (optional)", default=None)
    parser.add_argument("--email", type=str, help="New Admin Email", default=None)
    parser.add_argument("--password", type=str, help="New Admin Password", default=None)
    args, unknown = parser.parse_known_args()

    client = None
    try:
        # ---------------------------------------------------------------------
        # 2. Establish Secure Connection to MongoDB
        # ---------------------------------------------------------------------
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        db = client["asha_ehr"]
        users_collection = db["users"]

        # ---------------------------------------------------------------------
        # 3. Locate Existing Admin Account
        # ---------------------------------------------------------------------
        # Search for existing user with role "admin"
        admin_user = users_collection.find_one({"role": "admin"})
        if not admin_user:
            # Fallback search for workerId starting with ADM
            admin_user = users_collection.find_one({"workerId": {"$regex": "^ADM", "$options": "i"}})

        # Requirement 8: If no admin exists, display "Admin account not found."
        if not admin_user:
            print("Admin account not found.")
            if client:
                client.close()
            sys.exit(0)

        # ---------------------------------------------------------------------
        # 4. Prompt for New Admin Credentials (if not supplied via CLI flags)
        # ---------------------------------------------------------------------
        new_name = args.name
        new_email = args.email
        new_password = args.password

        # Only prompt interactively if flags were not provided on CLI
        cli_mode = (args.email is not None and args.password is not None)

        if not cli_mode:
            print("\n--- ASHA EHR Companion - Secure Admin Recovery ---")
            try:
                if new_name is None:
                    input_name = input("Enter new admin name (optional, press Enter to keep current): ").strip()
                    if input_name:
                        new_name = input_name

                if new_email is None:
                    new_email = input("Enter new admin email: ").strip()

                if new_password is None:
                    new_password = input("Enter new admin password: ").strip()

            except (KeyboardInterrupt, EOFError):
                print("\nOperation cancelled by user.")
                if client:
                    client.close()
                sys.exit(1)

        # Validate mandatory inputs
        if not new_email or not new_password:
            print("Error: New admin email and password cannot be empty.")
            if client:
                client.close()
            sys.exit(1)

        new_email = new_email.strip().lower()
        new_password = new_password.strip()

        # ---------------------------------------------------------------------
        # 5. Generate bcrypt Password Hash
        # ---------------------------------------------------------------------
        hashed_password = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        # ---------------------------------------------------------------------
        # 6. Perform Selective Update (Preserving _id, workerId, role, status, createdAt)
        # ---------------------------------------------------------------------
        update_data = {
            "email": new_email,
            "password": hashed_password,
            "updatedAt": datetime.utcnow().isoformat()
        }
        
        if new_name:
            update_data["fullName"] = new_name

        # Update ONLY specified fields for the matched admin document
        result = users_collection.update_one(
            {"_id": admin_user["_id"]},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            print("Admin account not found.")
            if client:
                client.close()
            sys.exit(1)

        # Requirement 3: Print required output on success
        print("\nAdmin updated successfully")
        print(f"New email: {new_email}")
        print("Password reset successful")

    except (ConnectionFailure, PyMongoError) as e:
        print(f"MongoDB error: {e}")
        if client:
            client.close()
        sys.exit(1)
    except Exception as e:
        print(f"An unexpected error occurred during admin update: {e}")
        if client:
            client.close()
        sys.exit(1)
    finally:
        if client:
            client.close()


if __name__ == "__main__":
    reset_admin()
    sys.exit(0)
