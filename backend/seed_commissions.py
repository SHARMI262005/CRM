import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from partners.models import PartnerProgram, PartnerProgramVersion, CommissionRule, Partner

# 1. Create Default Program
program, _ = PartnerProgram.objects.get_or_create(
    name="Standard Partner Program",
    description="Default 6% referral pool"
)

# 2. Create Version (6% total pool, 2 levels)
from datetime import date
version, _ = PartnerProgramVersion.objects.get_or_create(
    program=program,
    version=1,
    effective_from=date(2026, 1, 1),
    max_levels=2,
    total_pool_percentage=6.00
)

# 3. Create Rules (5% direct, 1% sponsor)
CommissionRule.objects.get_or_create(program_version=version, level=1, percentage=5.00)
CommissionRule.objects.get_or_create(program_version=version, level=2, percentage=1.00)

# 4. Assign to all active partners
partners = Partner.objects.all()
for p in partners:
    p.active_program_version = version
    p.save()
    
print("Seed completed: Program rules created and assigned to all partners.")
