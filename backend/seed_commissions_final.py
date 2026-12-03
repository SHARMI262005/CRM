import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from crm.models import Account, Opportunity, Payment
from partners.models import Partner, PartnerProgramVersion, CommissionRule, Referral, PartnerProgram
from decimal import Decimal
import datetime

User = get_user_model()
user, _ = User.objects.get_or_create(username='demo_partner', email='demo@partner.com')

print("1. Setting up Partner Program & Rules (10% Commission)...")
prog, _ = PartnerProgram.objects.get_or_create(name="Global Partner Program")
program = PartnerProgramVersion.objects.first()
if not program:
    program = PartnerProgramVersion.objects.create(
        program=prog, version=1, effective_from=datetime.date(2026, 1, 1),
        total_pool_percentage=Decimal('10.00'), max_levels=2
    )
CommissionRule.objects.get_or_create(program_version=program, level=1, percentage=Decimal('10.00'))

print("2. Creating Sample Partners...")
acc1, _ = Account.objects.get_or_create(account_id="ACC-P1", display_name="TechNova Solutions", account_type="PARTNER")
acc2, _ = Account.objects.get_or_create(account_id="ACC-P2", display_name="Apex Consulting", account_type="PARTNER")

p1, _ = Partner.objects.get_or_create(partner_id="PRT-001", defaults={'user': user, 'account': acc1})
p2, _ = Partner.objects.get_or_create(partner_id="PRT-002", defaults={'user': user, 'account': acc2})

print("3. Creating Accounts & Opportunities...")
account, _ = Account.objects.get_or_create(account_id="ACC-999", display_name="Global Corp Ltd", account_type="CUSTOMER")

examples = [
    {"opp_id": "OPP-101", "name": "Cloud Migration", "value": 100000, "payment": 100000, "partner": p1, "company": "Alpha Inc"},
    {"opp_id": "OPP-102", "name": "CRM Setup", "value": 50000, "payment": 25000, "partner": p2, "company": "Beta LLC"},
    {"opp_id": "OPP-103", "name": "Security Audit", "value": 75000, "payment": 75000, "partner": p1, "company": "Gamma Tech"},
    {"opp_id": "OPP-104", "name": "Data Pipeline", "value": 150000, "payment": 50000, "partner": p2, "company": "Delta Systems"},
    {"opp_id": "OPP-105", "name": "AI Integration", "value": 200000, "payment": 200000, "partner": p1, "company": "Omega Corp"},
]

for i, data in enumerate(examples):
    print(f"Creating Deal: {data['name']} (Value: {data['value']})")
    opp, created = Opportunity.objects.get_or_create(
        opportunity_id=data["opp_id"],
        defaults={
            'name': data["name"],
            'account': account,
            'estimated_value': Decimal(data["value"]),
            'stage': 'WON'
        }
    )
    if not created:
        opp.stage = 'WON'
        opp.estimated_value = Decimal(data["value"])
        opp.save()

    ref, _ = Referral.objects.get_or_create(
        referral_id=f"REF-90{i}",
        defaults={
            'submitting_partner': data["partner"],
            'prospect_company': data["company"],
            'contact_person': f"CEO {data['company']}",
            'phone_email': "demo@company.com",
            'requirement': data["name"],
            'status': 'WON',
            'opportunity': opp
        }
    )
    if not _:
        ref.opportunity = opp
        ref.status = 'WON'
        ref.save()

    print(f" -> Triggering Payment of {data['payment']} for {data['opp_id']}...")
    Payment.objects.create(
        opportunity=opp,
        amount=Decimal(data["payment"]),
        status='RECEIVED',
        reference_number=f"TXN-888{i}"
    )

print("\nSuccess! 5 Examples created and Commissions automatically generated.")
