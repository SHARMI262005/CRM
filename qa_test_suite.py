import requests
import json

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

# --- 1. AUTHENTICATION & LOGIN ---
print("\n--- AUTHENTICATION TESTING ---")
for role, creds in roles.items():
    res = requests.post(f"{BASE_URL}/auth/token/", json=creds)
    run_test(f"{role.capitalize()} Login Valid", res.status_code == 200, "Critical", f"{role} could not log in. Status: {res.status_code}")
    if res.status_code == 200:
        tokens[role] = res.json().get('access')

res = requests.post(f"{BASE_URL}/auth/token/", json={'username': 'admin_user', 'password': 'WrongPassword!'})
run_test("Invalid Login Rejection", res.status_code == 401, "High", "System accepted invalid password")


def get_headers(role):
    return {'Authorization': f"Bearer {tokens.get(role)}"}

# --- 2. ROLE-BASED ACCESS CONTROL (RBAC) ---
print("\n--- RBAC & DATA ISOLATION TESTING ---")

# Sales User trying to access Admin Automation Rules
res = requests.get(f"{BASE_URL}/crm/automation-rules/", headers=get_headers('sales'))
run_test("Sales User Blocked from Automation Rules", res.status_code in [403, 401], "High", f"Sales user accessed admin settings. Status: {res.status_code}")

# Partner User trying to access Internal CRM Leads
res = requests.get(f"{BASE_URL}/crm/leads/", headers=get_headers('partner'))
run_test("Partner User Blocked from Internal Leads", res.status_code in [403, 401] or (res.status_code == 200 and len(res.json()) == 0), "High", "Partner accessed internal CRM leads")


# --- 3. REFERRAL & COMMISSION WORKFLOW (E2E) ---
print("\n--- E2E WORKFLOW: PARTNER REFERRAL -> COMMISSION ---")

# Partner submits referral
ref_payload = {
    "referral_id": "QA-TEST-001",
    "prospect_company": "QA Test Corp",
    "contact_person": "John QA",
    "phone_email": "john.qa@test.com",
    "requirement": "Need a CRM"
}
res_ref = requests.post(f"{BASE_URL}/partners/referrals/", json=ref_payload, headers=get_headers('partner'))
run_test("Partner Submit Referral", res_ref.status_code == 201, "Critical", f"Failed to submit referral: {res_ref.text}")

# Check Duplicate Detection
ref_payload_dup = {
    "referral_id": "QA-TEST-002",
    "prospect_company": "QA Test Corp",  # Duplicate company
    "contact_person": "John QA",
    "phone_email": "john.qa@test.com",
    "requirement": "Duplicate check"
}
res_dup = requests.post(f"{BASE_URL}/partners/referrals/", json=ref_payload_dup, headers=get_headers('partner'))
if res_dup.status_code == 201:
    run_test("Duplicate Referral Handled", res_dup.json().get('status') == 'UNDER_REVIEW', "Medium", f"Duplicate was not flagged UNDER_REVIEW. Status was {res_dup.json().get('status')}")
else:
    run_test("Duplicate Referral Handled", False, "Medium", "Failed to submit duplicate referral")

# Sales user creates an Opportunity
opp_payload = {
    "opportunity_id": "OPP-QA-001",
    "name": "QA Test Corp Implementation",
    "estimated_value": "100000.00",
    "stage": "NEW"
}
res_opp = requests.post(f"{BASE_URL}/crm/opportunities/", json=opp_payload, headers=get_headers('sales'))
run_test("Sales User Create Opportunity", res_opp.status_code == 201, "High", f"Failed to create opportunity: {res_opp.text}")
opp_id = res_opp.json().get('id') if res_opp.status_code == 201 else None

if opp_id:
    # Admin manually links referral to opportunity (simulating backend process for testing Commission Engine)
    # Actually, let's just mark the opportunity as WON and see if commission engine crashes or works.
    res_won = requests.patch(f"{BASE_URL}/crm/opportunities/{opp_id}/", json={"stage": "WON"}, headers=get_headers('sales'))
    run_test("Sales User Mark Opportunity WON", res_won.status_code == 200, "High", f"Failed to mark WON: {res_won.text}")

# Check if Partner can see Commissions
res_comm = requests.get(f"{BASE_URL}/commissions/commissions/", headers=get_headers('partner'))
run_test("Partner Can View Commissions", res_comm.status_code == 200, "High", "Partner could not fetch commissions")

# --- 4. DATA VALIDATION & ERROR HANDLING ---
print("\n--- DATA VALIDATION & ERROR HANDLING ---")
invalid_opp_payload = {
    "opportunity_id": "", # Missing required
    "name": "",
    "estimated_value": "invalid_number"
}
res_inv = requests.post(f"{BASE_URL}/crm/opportunities/", json=invalid_opp_payload, headers=get_headers('sales'))
run_test("API Rejects Invalid Data", res_inv.status_code == 400, "Medium", "API accepted invalid data instead of 400")

print(f"\n--- TEST SUMMARY ---")
print(f"Passed: {results['passed']}")
print(f"Failed: {results['failed']}")

with open('qa_results.json', 'w') as f:
    json.dump(results, f)
