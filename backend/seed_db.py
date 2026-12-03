import os
import django
import random
from datetime import datetime, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from crm.models import Account, Contact, Lead, Opportunity
from support.models import SupportTicket
from partners.models import Partner
from commissions.models import Commission

User = get_user_model()

def seed():
    print("Clearing old data...")
    Lead.objects.all().delete()
    Opportunity.objects.all().delete()
    SupportTicket.objects.all().delete()
    Commission.objects.all().delete()
    Contact.objects.all().delete()
    Account.objects.all().delete()
    Partner.objects.all().delete()

    admin_user = User.objects.first()

    print("Creating Accounts...")
    acc1 = Account.objects.create(account_id="ACC-001", display_name="Acme Corp", industry="Technology", city="San Francisco", account_type="CUSTOMER")
    acc2 = Account.objects.create(account_id="ACC-002", display_name="Globex Inc", industry="Manufacturing", city="New York", account_type="PROSPECT")
    acc3 = Account.objects.create(account_id="ACC-003", display_name="Stark Industries", industry="Defense", city="Los Angeles", account_type="CUSTOMER")

    print("Creating Contacts...")
    Contact.objects.create(account=acc1, name="John Doe", email="john@acme.com", phone="555-0101")
    Contact.objects.create(account=acc2, name="Jane Smith", email="jane@globex.com", phone="555-0202")
    Contact.objects.create(account=acc3, name="Tony Stark", email="tony@stark.com", phone="555-0303")

    print("Creating Leads...")
    Lead.objects.create(lead_id="LD-100", company_name="Wayne Enterprises", contact_name="Bruce Wayne", email="bruce@wayne.com", estimated_budget=50000.00, source="WEBSITE", status="NEW")
    Lead.objects.create(lead_id="LD-101", company_name="Cyberdyne", contact_name="Miles Dyson", email="miles@cyberdyne.com", estimated_budget=15000.00, source="REFERRAL", status="CONTACTED")
    Lead.objects.create(lead_id="LD-102", company_name="Initech", contact_name="Peter Gibbons", email="peter@initech.com", estimated_budget=8000.00, source="CONFERENCE", status="QUALIFIED")
    Lead.objects.create(lead_id="LD-103", company_name="Umbrella Corp", contact_name="Albert Wesker", email="albert@umbrella.com", estimated_budget=120000.00, source="WEBSITE", status="NEW")

    print("Creating Opportunities...")
    Opportunity.objects.create(opportunity_id="OPP-200", account=acc1, name="Acme Server Upgrade", stage="DISCOVERY", estimated_value=25000.00, probability=20, expected_closing_date=datetime.now().date() + timedelta(days=30))
    Opportunity.objects.create(opportunity_id="OPP-201", account=acc2, name="Globex Factory Rollout", stage="PROPOSAL", estimated_value=75000.00, probability=50, expected_closing_date=datetime.now().date() + timedelta(days=15))
    Opportunity.objects.create(opportunity_id="OPP-202", account=acc3, name="Stark Defense Contract", stage="NEGOTIATION", estimated_value=150000.00, probability=80, expected_closing_date=datetime.now().date() + timedelta(days=5))
    Opportunity.objects.create(opportunity_id="OPP-203", account=acc1, name="Acme Cloud Migration", stage="WON", estimated_value=45000.00, probability=100, expected_closing_date=datetime.now().date() - timedelta(days=2))

    print("Creating Support Tickets...")
    SupportTicket.objects.create(ticket_id="TCK-900", account=acc1, subject="Server Downtime Issue", description="Servers went offline.", status="IN_PROGRESS", priority="HIGH")
    SupportTicket.objects.create(ticket_id="TCK-901", account=acc3, subject="Billing Error", description="Overcharged by $500.", status="NEW", priority="MEDIUM")
    SupportTicket.objects.create(ticket_id="TCK-902", account=acc2, subject="Login failure", description="Cannot access portal.", status="RESOLVED", priority="LOW")

    print("Creating Partners & Commissions...")
    prt1 = Partner.objects.create(user=admin_user, partner_id="PRT-001", referral_code="REF-ALPHA-99", status="ACTIVE")

    print("Database seeding complete!")

if __name__ == '__main__':
    seed()
