import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()
from crm.models import Account, Opportunity
a = Account.objects.first()
print(a.id if a else "No Account")
