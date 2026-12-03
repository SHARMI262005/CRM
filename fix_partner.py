import os
import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from partners.models import Partner
User = get_user_model()

partner_user = User.objects.filter(username='partner_user').first()
if partner_user:
    Partner.objects.get_or_create(
        user=partner_user,
        defaults={
            'partner_id': 'BZX-PT-001',
            'referral_code': 'PARTNER-TEST',
            'status': 'ACTIVE'
        }
    )
    print("Partner profile created for partner_user.")
