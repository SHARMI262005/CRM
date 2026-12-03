from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal
from django.conf import settings

class Account(models.Model):
    ACCOUNT_TYPES = (
        ('PROSPECT', 'Prospect'),
        ('CUSTOMER', 'Customer'),
        ('PARTNER', 'Partner'),
        ('VENDOR', 'Vendor'),
        ('STRATEGIC', 'Strategic Account'),
        ('FORMER', 'Former Customer'),
    )
    
    account_id = models.CharField(max_length=50, unique=True)
    legal_name = models.CharField(max_length=255)
    display_name = models.CharField(max_length=255)
    industry = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)
    gstin = models.CharField(max_length=50, blank=True)
    pan = models.CharField(max_length=50, blank=True)
    cin = models.CharField(max_length=50, blank=True)
    company_size = models.CharField(max_length=100, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    employees = models.IntegerField(null=True, blank=True)
    annual_revenue_range = models.CharField(max_length=100, blank=True)
    account_type = models.CharField(max_length=20, choices=ACCOUNT_TYPES, default='PROSPECT')
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='owned_accounts')
    status = models.CharField(max_length=50, default='Active')
    source = models.CharField(max_length=100, blank=True)
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.display_name

class Contact(models.Model):
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='contacts')
    name = models.CharField(max_length=255)
    designation = models.CharField(max_length=255, blank=True)
    department = models.CharField(max_length=100, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    whatsapp = models.CharField(max_length=50, blank=True)
    linkedin = models.URLField(blank=True)
    is_decision_maker = models.BooleanField(default=False)
    is_influencer = models.BooleanField(default=False)
    is_primary = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.account.display_name})"

class Lead(models.Model):
    STATUS_CHOICES = (
        ('NEW', 'New'),
        ('ASSIGNED', 'Assigned'),
        ('CONTACTED', 'Contacted'),
        ('CONFIRMED', 'Confirmed'),
        ('RESPONDED', 'Responded'),
        ('QUALIFICATION', 'Qualification'),
        ('QUALIFIED', 'Qualified'),
        ('NURTURING', 'Nurturing'),
        ('UNQUALIFIED', 'Unqualified'),
        ('CONVERTED', 'Converted'),
        ('LOST', 'Lost'),
    )
    
    lead_id = models.CharField(max_length=50, unique=True)
    company_name = models.CharField(max_length=255)
    contact_name = models.CharField(max_length=255)
    designation = models.CharField(max_length=255, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    website = models.URLField(blank=True)
    location = models.CharField(max_length=255, blank=True)
    industry = models.CharField(max_length=100, blank=True)
    requirement = models.TextField(blank=True)
    estimated_budget = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    custom_commission_rate = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, help_text="Overrides partner and global commission rule if set")
    sponsor_custom_rate = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, help_text="Overrides global sponsor commission rule if set")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='NEW')
    source = models.CharField(max_length=100, blank=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='assigned_leads')
    
    # Qualification info (BANT)
    budget_identified = models.BooleanField(default=False)
    authority_identified = models.BooleanField(default=False)
    need_identified = models.BooleanField(default=False)
    timeline = models.CharField(max_length=255, blank=True)
    
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.company_name} - {self.contact_name}"

class Product(models.Model):
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, default='Product')
    is_active = models.BooleanField(default=True)
    default_price = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)

    def __str__(self):
        return self.name

class Opportunity(models.Model):
    STAGE_CHOICES = (
        ('DISCOVERY', 'Discovery'),
        ('PROPOSAL', 'Proposal / Quotation'),
        ('NEGOTIATION', 'Negotiation'),
        ('WON', 'Closed Won'),
        ('LOST', 'Closed Lost'),
    )
    
    opportunity_id = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='opportunities')
    primary_contact = models.ForeignKey(Contact, on_delete=models.SET_NULL, null=True, related_name='opportunities')
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='owned_opportunities')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='opportunities')
    estimated_value = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    probability = models.IntegerField(default=10) # 0-100%
    expected_closing_date = models.DateField(null=True, blank=True)
    stage = models.CharField(max_length=50, choices=STAGE_CHOICES, default='DISCOVERY')
    stage_updated_date = models.DateTimeField(auto_now_add=True)
    lost_reason = models.TextField(blank=True, null=True, help_text="Reason why the opportunity was lost")
    
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        if self.pk:
            old_opp = Opportunity.objects.get(pk=self.pk)
            if old_opp.stage != self.stage:
                from django.utils import timezone
                self.stage_updated_date = timezone.now()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.opportunity_id} - {self.name}"

class Proposal(models.Model):
    STATUS_CHOICES = (
        ('DRAFT', 'Draft'),
        ('SENT', 'Sent to Client'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
    )
    
    proposal_id = models.CharField(max_length=50, unique=True)
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name='proposals')
    document_url = models.URLField(blank=True, null=True, help_text="Link to external proposal document")
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    valid_until = models.DateField(null=True, blank=True)
    
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.proposal_id} for {self.opportunity.name}"

class Document(models.Model):
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='documents', null=True, blank=True)
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name='documents', null=True, blank=True)
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='documents/%Y/%m/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.title

class Payment(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('PARTIAL', 'Partial'),
        ('RECEIVED', 'Received'),
        ('FAILED', 'Failed'),
    )
    
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    payment_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='PENDING')
    reference_number = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Payment for {self.opportunity.name} - {self.amount}"

class Activity(models.Model):
    ACTIVITY_TYPES = (
        ('CALL', 'Call'),
        ('MEETING', 'Meeting'),
        ('EMAIL', 'Email'),
        ('WHATSAPP', 'WhatsApp'),
        ('NOTE', 'Note'),
    )
    
    activity_type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    subject = models.CharField(max_length=255)
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name='activities', null=True, blank=True)
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name='activities', null=True, blank=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='activities')
    outcome = models.TextField(blank=True)
    created_date = models.DateTimeField(auto_now_add=True)

class Task(models.Model):
    subject = models.CharField(max_length=255)
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name='tasks', null=True, blank=True)
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name='tasks', null=True, blank=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='tasks')
    due_date = models.DateField()
    is_completed = models.BooleanField(default=False)
    created_date = models.DateTimeField(auto_now_add=True)




class AutomationRule(models.Model):
    TRIGGER_MODELS = (
        ('Lead', 'Lead'),
        ('Opportunity', 'Opportunity'),
        ('Partner', 'Partner'),
    )
    TRIGGER_EVENTS = (
        ('CREATE', 'Created'),
        ('UPDATE', 'Updated'),
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    trigger_model = models.CharField(max_length=50, choices=TRIGGER_MODELS)
    trigger_event = models.CharField(max_length=50, choices=TRIGGER_EVENTS)
    conditions = models.JSONField(default=dict, blank=True, help_text="e.g. {'source': 'PARTNER', 'status': 'NEW'}")
    action_type = models.CharField(max_length=50, choices=(
        ('ASSIGN_OWNER', 'Assign Owner'),
        ('SEND_EMAIL', 'Send Email'),
        ('SEND_NOTIFICATION', 'Send Notification'),
        ('UPDATE_FIELD', 'Update Field'),
    ))
    action_payload = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name



class CommissionDispute(models.Model):
    STATUS_CHOICES = (
        ('OPEN', 'Open'),
        ('UNDER_REVIEW', 'Under Review'),
        ('RESOLVED', 'Resolved'),
        ('REJECTED', 'Rejected'),
    )
    commission = models.ForeignKey('commissions.Commission', on_delete=models.CASCADE, related_name='disputes')
    raised_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='raised_disputes')
    reason = models.TextField()
    expected_amount = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN')
    resolution_notes = models.TextField(blank=True)
    resolved_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='resolved_disputes')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Dispute #{self.id} - {self.status}"

class PartnerRegistrationApplication(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    )
    full_name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    company_name = models.CharField(max_length=255, blank=True)
    pan_number = models.CharField(max_length=15, blank=True)
    city = models.CharField(max_length=100, blank=True)
    why_join = models.TextField()
    referral_code_used = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    applied_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.full_name} ({self.email})"

class OTPVerification(models.Model):
    email = models.EmailField(unique=True)
    otp_code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.email} - {self.otp_code}"
