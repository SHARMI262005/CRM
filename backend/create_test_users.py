import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

users_to_create = [
    {"username": "admin_user", "role": "SUPER_ADMIN", "password": "TestPassword123!"},
    {"username": "sales_user", "role": "SALES_EXECUTIVE", "password": "TestPassword123!"},
    {"username": "partner_user", "role": "REFERRAL_PARTNER", "password": "TestPassword123!"},
]

for data in users_to_create:
    user, created = User.objects.get_or_create(username=data["username"])
    user.set_password(data["password"])
    user.role = data["role"]
    if data["role"] == "SUPER_ADMIN":
        user.is_superuser = True
        user.is_staff = True
    elif data["role"] == "SALES_EXECUTIVE":
        user.is_staff = True
        user.is_superuser = False
    else:
        user.is_staff = False
        user.is_superuser = False
    user.save()
    print(f"Created/Updated {data['username']} with role {data['role']}")
