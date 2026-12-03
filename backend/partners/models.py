from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal
from django.conf import settings
from crm.models import Account, Lead, Opportunity

class PartnerProgram(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

class PartnerProgramVersion(models.Model):
    program = models.ForeignKey(PartnerProgram, on_delete=models.CASCADE, related_name='versions')
    version = models.IntegerField()
    effective_from = models.DateField()
    effective_to = models.DateField(null=True, blank=True)
    max_levels = models.IntegerField(default=2)
    total_pool_percentage = models.DecimalField(max_digits=5, decimal_places=2, help_text="Total commission pool percentage (e.g., 6.00)")

class CommissionRule(models.Model):
    program_version = models.ForeignKey(PartnerProgramVersion, on_delete=models.CASCADE, related_name='rules')
    level = models.IntegerField(help_text="Level in the hierarchy (1 for Direct Partner, 2 for Sponsor)")
    percentage = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(Decimal('0.00'))])

class Partner(models.Model):
    STATUS_CHOICES = (
        ('APPLIED', 'Applied'),
        ('UNDER_REVIEW', 'Under Review'),
        ('APPROVED', 'Approved'),
        ('ACTIVE', 'Active'),
        ('SUSPENDED', 'Suspended'),
        ('INACTIVE', 'Inactive'),
        ('REJECTED', 'Rejected'),
        ('TERMINATED', 'Terminated'),
    )
    
    partner_id = models.CharField(max_length=50, unique=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='partner_profile', null=True, blank=True)
    account = models.OneToOneField(Account, on_delete=models.SET_NULL, null=True, blank=True, related_name='partner_details')
    sponsor = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='referred_partners')
    custom_commission_rate = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, help_text="Overrides global commission rule if set", validators=[MinValueValidator(Decimal('0.00'))])
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='APPLIED')
    referral_code = models.CharField(max_length=100, unique=True)
    pan_number = models.CharField(max_length=10, blank=True, help_text="Permanent Account Number for TDS deduction")
    active_program_version = models.ForeignKey(PartnerProgramVersion, on_delete=models.SET_NULL, null=True, blank=True)
    joined_date = models.DateTimeField(auto_now_add=True)

class Referral(models.Model):
    STATUS_CHOICES = (
        ('SUBMITTED', 'Submitted'),
        ('UNDER_REVIEW', 'Under Review'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('LEAD_CREATED', 'Lead Created'),
        ('OPPORTUNITY', 'Opportunity'),
        ('WON', 'Won'),
        ('COMMISSION_ELIGIBLE', 'Commission Eligible'),
        ('PAID', 'Paid'),
    )
    
    referral_id = models.CharField(max_length=50, unique=True)
    submitting_partner = models.ForeignKey(Partner, on_delete=models.CASCADE, related_name='submitted_referrals')
    prospect_company = models.CharField(max_length=255)
    contact_person = models.CharField(max_length=255)
    phone_email = models.CharField(max_length=255)
    requirement = models.TextField()
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='SUBMITTED')
    lead = models.ForeignKey(Lead, on_delete=models.SET_NULL, null=True, blank=True, related_name='originating_referral')
    opportunity = models.ForeignKey(Opportunity, on_delete=models.SET_NULL, null=True, blank=True, related_name='originating_referral')
    submitted_date = models.DateTimeField(auto_now_add=True)

