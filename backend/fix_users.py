import django
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from users.models import User
for u in User.objects.all():
    u.save()
print('Users updated.')
