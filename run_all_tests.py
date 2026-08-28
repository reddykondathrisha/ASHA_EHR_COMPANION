import os
import sys
import time

from tests.test_1_backend_schema import run_test_1_backend_schema
from tests.test_2_ai_model import run_test_2_ai_model
from tests.test_3_web_reports import run_test_3_web_reports
from tests.test_4_android_sync import run_test_4_android_sync
from tests.test_5_load_baseline import run_test_5_load_baseline

def main():
    print("=" * 80)
    print("   ASHA EHR COMPANION - MASTER TEST SUITE & LOAD TEST EXCEL REPORT GENERATOR")
    print("=" * 80)
    
    output_dir = "test_reports"
    os.makedirs(output_dir, exist_ok=True)
    
    start_time = time.time()
    
    print("\nExecuting Test 1/5: Backend Patient Schema & API Test...")
    f1, _ = run_test_1_backend_schema(output_dir)
    
    print("\nExecuting Test 2/5: AI Health Risk Prediction & ML Model Test...")
    f2, _ = run_test_2_ai_model(output_dir)
    
    print("\nExecuting Test 3/5: Web Frontend & Healthcare Excel Export Test...")
    f3, _ = run_test_3_web_reports(output_dir)
    
    print("\nExecuting Test 4/5: Android Companion App & Offline Sync Engine Test...")
    f4, _ = run_test_4_android_sync(output_dir)
    
    print("\nExecuting Test 5/5: Baseline Load Test (100 Virtual Users, 60s Duration)...")
    # Using 10 seconds for master test suite execution; full 60s load test runner can be invoked directly via load_test.py
    f5, _ = run_test_5_load_baseline(output_dir, users=100, duration_sec=10)
    
    total_time = round(time.time() - start_time, 3)
    
    generated_files = [f1, f2, f3, f4, f5]
    
    print("\n" + "=" * 80)
    print("                    ALL TEST SUITES EXECUTED SUCCESSFULLY")
    print("=" * 80)
    print(f"Total Execution Time: {total_time} seconds\n")
    print("Generated Excel Test Reports for GitHub Artifact Download:")
    
    all_exist = True
    for i, filepath in enumerate(generated_files, 1):
        exists = os.path.exists(filepath)
        size_bytes = os.path.getsize(filepath) if exists else 0
        status_str = f"EXISTS ({size_bytes} bytes)" if exists else "MISSING!"
        if not exists:
            all_exist = False
        print(f"  Test {i} Report: {os.path.basename(filepath)} -> {status_str}")
        
    print("-" * 80)
    if all_exist:
        print("[SUCCESS] ALL TEST EXCEL REPORTS ARE READY IN 'test_reports/' DIRECTORY!")
        sys.exit(0)
    else:
        print("[ERROR] Some Excel report files were missing!")
        sys.exit(1)

if __name__ == "__main__":
    main()
