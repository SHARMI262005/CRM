import requests
import json
import random
import time

BASE_URL = 'http://127.0.0.1:8000/api/v1'

roles = {
    'admin': {'username': 'admin_user', 'password': 'TestPassword123!'},
    'sales': {'username': 'sales_user', 'password': 'TestPassword123!'},
    'partner': {'username': 'partner_user', 'password': 'TestPassword123!'}
}

tokens = {}
results = {"passed": 0, "failed": 0, "bugs": []}

def run_test(name, condition, bug_severity="Medium", bug_desc=""):
    if condition:
        results["passed"] += 1
        print(f"[PASS] {name}")
    else:
        results["failed"] += 1
        results["bugs"].append({"name": name, "severity": bug_severity, "desc": bug_desc})
        print(f"[FAIL] {name} - {bug_desc}")

for role, creds in roles.items():
    res = requests.post(f"{BASE_URL}/auth/token/", json=creds)
    if res.status_code == 200:
        tokens[role] = res.json().get('access')

def get_headers(role):
    return {'Authorization': f"Bearer {tokens.get(role)}"}

time.sleep(1)

# Partner Submit Referral
random_id = random.randint(100000, 999999)
ref_payload = {
    "referral_id": f"QA-TEST-{random_id}",
    "prospect_company": f"QA Test Corp {random_id}",
    "contact_person": "John QA",
    "phone_email": f"john{random_id}@test.com",
    "requirement": "Need a CRM"
}
res_ref = requests.post(f"{BASE_URL}/partners/referrals/", json=ref_payload, headers=get_headers('partner'))
run_test("Partner Submit Referral", res_ref.status_code == 201, "Critical", f"Failed to submit referral: {res_ref.text}")
ref_id = res_ref.json().get('id') if res_ref.status_code == 201 else None

# Duplicate Check
res_dup = requests.post(f"{BASE_URL}/partners/referrals/", json=ref_payload, headers=get_headers('partner'))
if res_dup.status_code == 201:
    run_test("Duplicate Referral Handled", res_dup.json().get('status') == 'UNDER_REVIEW', "Medium", "Duplicate not flagged.")
else:
    run_test("Duplicate Referral Handled", False, "Medium", f"Failed to submit duplicate: {res_dup.text}")

# Filter Check
res_filter = requests.get(f"{BASE_URL}/partners/partners/", headers=get_headers('admin'))
run_test("Partner Filter Check", res_filter.status_code == 200, "High", f"Filter API crashed: {res_filter.status_code}")

print(f"\nFinal Results: Passed {results['passed']}, Failed {results['failed']}")
