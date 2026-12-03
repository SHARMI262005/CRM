import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api/v1'

roles = {
    'admin': {'username': 'admin_user', 'password': 'TestPassword123!'},
    'sales': {'username': 'sales_user', 'password': 'TestPassword123!'},
    'partner': {'username': 'partner_user', 'password': 'TestPassword123!'}
}

tokens = {}
bugs = []

for role, creds in roles.items():
    try:
        res = requests.post(f"{BASE_URL}/auth/token/", json=creds)
        if res.status_code == 200:
            tokens[role] = res.json().get('access')
    except Exception as e:
        print(f"Error logging in {role}: {e}")

def get_headers(role):
    return {'Authorization': f"Bearer {tokens.get(role)}"} if role else {}

endpoints = [
    '/crm/accounts/', '/crm/contacts/', '/crm/leads/', '/crm/opportunities/',
    '/crm/activities/', '/crm/tasks/', '/crm/proposals/',
    '/partners/programs/', '/partners/program-versions/', '/partners/rules/',
    '/partners/partners/', '/partners/referrals/',
    '/commissions/commissions/', '/commissions/payouts/'
]

print("--- STARTING API SWEEP ---")

for ep in endpoints:
    url = f"{BASE_URL}{ep}"
    
    # 1. Unauthenticated Access
    res_unauth = requests.get(url)
    if res_unauth.status_code not in [401, 403]:
        bugs.append(f"Security Flaw: {ep} allows unauthenticated access ({res_unauth.status_code})")
        
    # 2. 500 Error Checks on Empty POST
    for role in tokens.keys():
        res_empty = requests.post(url, json={}, headers=get_headers(role))
        if res_empty.status_code >= 500:
            bugs.append(f"500 Error: {role} POST empty payload to {ep} crashed server.")
            
        # 3. 500 Error Checks on Malformed Data Types
        res_malformed = requests.post(url, json={"name": {"nested": "dict"}, "estimated_value": "abc"}, headers=get_headers(role))
        if res_malformed.status_code >= 500:
            bugs.append(f"500 Error: {role} POST malformed payload to {ep} crashed server.")

if not bugs:
    print("Zero 500 errors or unauthenticated access flaws found!")
else:
    for b in bugs:
        print(b)
