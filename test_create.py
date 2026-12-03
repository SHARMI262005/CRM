import requests
import random

BASE_URL = 'http://127.0.0.1:8000/api/v1'
creds = {'username': 'sales_user', 'password': 'TestPassword123!'}
token = requests.post(f"{BASE_URL}/auth/token/", json=creds).json().get('access')
headers = {'Authorization': f"Bearer {token}"}

payload = {
    "lead_id": f"L-{random.randint(1000, 9999)}",
    "company_name": "Test Co",
    "contact_name": "John Doe",
    "email": "test@test.com",
    "phone": "1234567890",
    "status": "NEW" # Assuming NEW is valid, let's see
}
res = requests.post(f"{BASE_URL}/crm/leads/", json=payload, headers=headers)
print("Lead POST status:", res.status_code)
print("Lead Response:", res.text)
