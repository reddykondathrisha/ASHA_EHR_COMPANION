import os
from pymongo import MongoClient
from dotenv import load_dotenv
from fastapi.testclient import TestClient
from main import app, get_current_user

load_dotenv()
client = MongoClient(os.getenv('MONGO_URI', 'mongodb://localhost:27017'))
db = client['asha_ehr']

patients = list(db['patients'].find({}))
print(f'Total Patients in DB: {len(patients)}')

legacy_keys = ['name', 'firstName', 'lastName', 'patientName', 'mobileNumber', 'medicalHistory', 'currentMedications']

for p in patients:
    p_keys = set(p.keys())
    bad_keys = p_keys.intersection(legacy_keys)
    assert not bad_keys, f"Document {p.get('_id')} still has legacy keys: {bad_keys}"
    assert 'fullName' in p, f"Document {p.get('_id')} missing fullName!"
    assert 'phone' in p, f"Document {p.get('_id')} missing phone!"
    assert 'updatedAt' in p, f"Document {p.get('_id')} missing updatedAt!"

print('SUCCESS: All MongoDB patient documents clean! Zero legacy keys found!')

app.dependency_overrides[get_current_user] = lambda: {"workerId": "ASH-1001", "role": "admin"}
test_client = TestClient(app)
res = test_client.get('/patients')
print('GET /patients status:', res.status_code)
assert res.status_code == 200
p_list = res.json().get('patients', [])
print(f'Fetched {len(p_list)} patients via API.')
if p_list:
    sample = p_list[0]
    print('Sample API Patient response keys:', list(sample.keys()))
    assert 'fullName' in sample
    assert 'phone' in sample

print('\nALL MONGODB AND FASTAPI PATIENT SCHEMA TESTS PASSED SUCCESSFULLY!')
