import os
import sys
from load_test import run_baseline_load_test

def run_test_5_load_baseline(output_dir="test_reports", users=100, duration_sec=60):
    report_file, metrics = run_baseline_load_test(users=users, duration_sec=duration_sec, output_dir=output_dir)
    return report_file, metrics

if __name__ == "__main__":
    run_test_5_load_baseline()
