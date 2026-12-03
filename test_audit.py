import os
import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()
from audit.models import AuditLog
print("Total Audit Logs:", AuditLog.objects.count())
for log in AuditLog.objects.order_by('-timestamp')[:1]:
    print("Latest log:", log.action, log.model_name, "User:", log.user.username if log.user else "System")
