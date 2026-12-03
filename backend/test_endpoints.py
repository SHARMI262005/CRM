import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
import json

User = get_user_model()
client = APIClient()
user, _ = User.objects.get_or_create(username='test_admin', email='test@admin.com')
client.force_authenticate(user=user)

endpoints = [
    ('/api/v1/crm/leads/', 'GET', None),
    ('/api/v1/crm/accounts/', 'GET', None),
    ('/api/v1/crm/opportunities/', 'GET', None),
    ('/api/v1/crm/partner-applications/', 'GET', None),
    ('/api/v1/crm/commission-disputes/', 'GET', None),
    ('/api/v1/crm/documents/', 'GET', None),
    ('/api/v1/crm/automation-rules/', 'GET', None),
    ('/api/v1/crm/audit-logs/', 'GET', None),
    ('/api/v1/crm/chatbot/', 'POST', {'message': 'hello'}),
    ('/api/v1/crm/chatbot/', 'POST', {'message': 'leads'}),
    ('/api/v1/crm/chatbot/', 'POST', {'message': 'pipeline'}),
]

print("--- API HEALTH CHECK ---")
all_passed = True
for url, method, data in endpoints:
    try:
        if method == 'GET':
            res = client.get(url)
        else:
            res = client.post(url, data, format='json')
        
        status = res.status_code
        if status in [200, 201]:
            print(f"[OK] {method} {url} - Status: {status}")
        else:
            print(f"[FAIL] {method} {url} - Status: {status}")
            print(res.content)
            all_passed = False
    except Exception as e:
        print(f"[ERROR] {method} {url} - Exception: {e}")
        all_passed = False

if all_passed:
    print("\nAll endpoints passed successfully!")
else:
    print("\nSome endpoints failed.")
