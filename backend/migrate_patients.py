"""
MongoDB Patient Schema Migration Script
----------------------------------------
Migrates existing Patient documents in the 'patients' collection of 'asha_ehr':
1. Copies 'patientName' / 'name' / 'firstName' + 'lastName' -> 'fullName' if missing.
2. Copies 'mobileNumber' / 'mobile' -> 'phone' if missing.
3. Sets 'updatedAt' and 'createdAt' timestamps if missing.
4. If 'medicalHistory' or 'currentMedications' exist, creates an initial record in 'consultations' collection linked by 'patientId'.
5. Unsets redundant fields ('name', 'firstName', 'lastName', 'patientName', 'mobileNumber', 'mobile', 'medicalHistory', 'currentMedications') from all patient documents.
"""

import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()
script_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(script_dir, ".env"))

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")


def migrate_patients():
    print("Connecting to MongoDB for Patient Schema Migration...")
    client = MongoClient(MONGO_URI)
    db = client["asha_ehr"]

    patients_collection = db["patients"]
    consultations_collection = db["consultations"]

    patients = list(patients_collection.find({}))
    print(f"Found {len(patients)} documents in 'patients' collection.")

    updated_count = 0
    cleaned_count = 0
    consultations_created = 0

    now_iso = datetime.utcnow().isoformat()

    for doc in patients:
        doc_id = doc["_id"]
        updates = {}
        unsets = {}

        # 1. Consolidate full name -> 'fullName'
        first_name = (doc.get("firstName") or doc.get("patientName") or "").strip()
        last_name = (doc.get("lastName") or "").strip()
        combined_name = f"{first_name} {last_name}".strip()
        existing_full = (doc.get("fullName") or doc.get("patientName") or doc.get("name") or combined_name or "Patient Record").strip()
        updates["fullName"] = existing_full

        if "name" in doc:
            unsets["name"] = ""
        if "patientName" in doc:
            unsets["patientName"] = ""
        if "firstName" in doc:
            unsets["firstName"] = ""
        if "lastName" in doc:
            unsets["lastName"] = ""

        # 2. Consolidate phone -> 'phone'
        existing_phone = (doc.get("phone") or doc.get("mobileNumber") or doc.get("mobile") or "").strip()
        updates["phone"] = existing_phone

        if "mobileNumber" in doc:
            unsets["mobileNumber"] = ""
        if "mobile" in doc:
            unsets["mobile"] = ""

        # 3. Timestamps
        if not doc.get("createdAt"):
            updates["createdAt"] = now_iso
        if not doc.get("updatedAt"):
            updates["updatedAt"] = now_iso

        # 4. Migrate medicalHistory / currentMedications to Consultations collection if present
        med_history = (doc.get("medicalHistory") or "").strip()
        curr_meds = (doc.get("currentMedications") or "").strip()
        p_id = (doc.get("patientId") or str(doc_id)).strip()

        if "medicalHistory" in doc:
            unsets["medicalHistory"] = ""
        if "currentMedications" in doc:
            unsets["currentMedications"] = ""

        if med_history or curr_meds:
            # Check if consultation already exists for patient
            existing_c = consultations_collection.find_one({"$or": [{"patientId": p_id}, {"patientId": str(doc_id)}]})
            if not existing_c:
                c_count = consultations_collection.count_documents({}) + 1001
                c_id = f"CNS-{c_count}"
                consultation_doc = {
                    "consultationId": c_id,
                    "patientId": p_id,
                    "workerId": doc.get("workerId") or doc.get("createdBy") or "ASH-1001",
                    "workerName": "ASHA Worker",
                    "consultationDate": doc.get("createdAt", now_iso)[:10],
                    "visitNumber": 1,
                    "chiefComplaint": med_history or "Initial Registration Checkup",
                    "symptoms": doc.get("symptoms", "") or med_history,
                    "diagnosis": doc.get("possibleCondition", "") or "General Checkup",
                    "disease": doc.get("possibleCondition", "") or "General Checkup",
                    "medications": curr_meds,
                    "doctorAdvice": doc.get("recommendation", "") or "Initial health assessment",
                    "status": "Routine Visit",
                    "createdAt": doc.get("createdAt", now_iso),
                    "updatedAt": now_iso
                }
                consultations_collection.insert_one(consultation_doc)
                consultations_created += 1

        # Apply database operations
        mongo_update = {}
        if updates:
            mongo_update["$set"] = updates
        if unsets:
            mongo_update["$unset"] = unsets

        if mongo_update:
            patients_collection.update_one({"_id": doc_id}, mongo_update)
            if updates:
                updated_count += 1
            if unsets:
                cleaned_count += 1

    print("Patient Migration completed cleanly!")
    print(f"  - Patients updated with standardized fields: {updated_count}")
    print(f"  - Patients cleaned of redundant fields ('name', 'mobileNumber', 'medicalHistory', etc.): {cleaned_count}")
    print(f"  - Initial Consultation records created: {consultations_created}")

    client.close()


if __name__ == "__main__":
    migrate_patients()
