import getpass
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'superadmin')
email = os.environ.get('DJANGO_SUPERUSER_EMAIL', 'admin@example.com')
password = os.environ.get('DJANGO_SUPERUSER_PASSWORD') or getpass.getpass(
    f'Password for superuser "{username}": '
)

if not password:
    raise SystemExit('Aborting: DJANGO_SUPERUSER_PASSWORD cannot be empty.')

user, _ = User.objects.get_or_create(username=username)
user.email = email
user.set_password(password)
user.is_superuser = True
user.is_staff = True
user.role = 'SUPER_ADMIN'
user.save()

print(f'SUCCESS: Super admin {username} created/updated.')
