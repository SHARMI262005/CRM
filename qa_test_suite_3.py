import requests
import json
import random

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
        print(f"[FAIL] {name}")

for role, creds in roles.items():
    res = requests.post(f"{BASE_URL}/auth/token/", json=creds)
    if res.status_code == 200:
        tokens[role] = res.json().get('access')

def get_headers(role):
    return {'Authorization': f"Bearer {tokens.get(role)}"}

# Partner Submit Referral
random_id = random.randint(10000, 99999)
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
ref_payload_dup = {
    "referral_id": f"QA-TEST-DUP-{random_id}",
    "prospect_company": f"QA Test Corp {random_id}",
    "contact_person": "John QA",
    "phone_email": f"john{random_id}@test.com",
    "requirement": "Duplicate check"
}
res_dup = requests.post(f"{BASE_URL}/partners/referrals/", json=ref_payload_dup, headers=get_headers('partner'))
if res_dup.status_code == 201:
    run_test("Duplicate Referral Handled", res_dup.json().get('status') == 'UNDER_REVIEW', "Medium", "Duplicate not flagged.")
else:
    run_test("Duplicate Referral Handled", False, "Medium", f"Failed to submit duplicate: {res_dup.text}")

# Create Account and Opp
acc_payload = {
    "account_id": f"ACC-{random_id}",
    "legal_name": "QA Account",
    "display_name": "QA Account",
    "name": "QA Account"
}
res_acc = requests.post(f"{BASE_URL}/crm/accounts/", json=acc_payload, headers=get_headers('sales'))
run_test("Sales User Create Account", res_acc.status_code == 201, "High", f"Failed to create account: {res_acc.text}")
acc_id = res_acc.json().get('id') if res_acc.status_code == 201 else None

if acc_id:
    opp_payload = {
        "opportunity_id": f"OPP-QA-{random_id}",
        "name": "QA Test Corp Implementation",
        "account": acc_id,
        "estimated_value": "100000.00",
        "stage": "NEW_OPPORTUNITY" # Use actual stage
    }
    res_opp = requests.post(f"{BASE_URL}/crm/opportunities/", json=opp_payload, headers=get_headers('sales'))
    
    # Check if stage was an issue
    if res_opp.status_code == 400 and 'stage' in res_opp.text:
        opp_payload['stage'] = "DISCOVERY" # fallback
        res_opp = requests.post(f"{BASE_URL}/crm/opportunities/", json=opp_payload, headers=get_headers('sales'))
        
    run_test("Sales User Create Opportunity", res_opp.status_code == 201, "High", f"Failed to create opportunity: {res_opp.text}")
    opp_id = res_opp.json().get('id') if res_opp.status_code == 201 else None

    if opp_id and ref_id:
        res_patch = requests.patch(f"{BASE_URL}/crm/opportunities/{opp_id}/", json={"originating_referral": ref_id}, headers=get_headers('admin'))
        res_won = requests.patch(f"{BASE_URL}/crm/opportunities/{opp_id}/", json={"stage": "WON"}, headers=get_headers('sales'))
        run_test("Sales User Mark Opportunity WON", res_won.status_code == 200, "High", f"Failed to mark WON: {res_won.text}")

with open('qa_results3.json', 'w') as f:
    json.dump(results, f)
