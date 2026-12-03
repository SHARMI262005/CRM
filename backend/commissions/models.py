from django.db import models
from partners.models import Partner, PartnerProgramVersion, CommissionRule, Referral
from crm.models import Opportunity

class Commission(models.Model):
    STATUS_CHOICES = (
        ('CALCULATED', 'Calculated'),
        ('PENDING_APPROVAL', 'Pending Approval'),
        ('APPROVED', 'Approved'),
        ('PENDING_PAYOUT', 'Pending Payout'),
        ('PAYMENT_PROCESSING', 'Payment Processing'),
        ('PAID', 'Paid'),
        ('ON_HOLD', 'On Hold'),
        ('DISPUTED', 'Disputed'),
        ('CANCELLED', 'Cancelled'),
        ('REVERSED', 'Reversed'),
    )

    referral = models.ForeignKey(Referral, on_delete=models.CASCADE, related_name='commissions')
    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE)
    partner = models.ForeignKey(Partner, on_delete=models.CASCADE, related_name='earned_commissions')
    program_version = models.ForeignKey(PartnerProgramVersion, on_delete=models.PROTECT)
    rule = models.ForeignKey(CommissionRule, on_delete=models.PROTECT)
    
    base_amount = models.DecimalField(max_digits=15, decimal_places=2)
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    calculated_amount = models.DecimalField(max_digits=15, decimal_places=2)
    
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='CALCULATED')
    calculated_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    # Partial payment fields (Sprint 5)
    partial_payment_model = models.CharField(
        max_length=1,
        choices=[('A', 'Proportional (Model A)'), ('B', 'Wait Full Payment (Model B)')],
        default='B',
    )
    base_amount_paid = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)

class Payout(models.Model):
    payout_id = models.CharField(max_length=50, unique=True)
    partner = models.ForeignKey(Partner, on_delete=models.CASCADE, related_name='payouts')
    commissions = models.ManyToManyField(Commission, related_name='included_in_payout')
    gross_amount = models.DecimalField(max_digits=15, decimal_places=2)
    tds_pan_number = models.CharField(max_length=10, blank=True, help_text="PAN applied during this specific payout")
    tax_deductions = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    net_amount = models.DecimalField(max_digits=15, decimal_places=2)
    status = models.CharField(max_length=50, default='PENDING')
    payment_date = models.DateTimeField(null=True, blank=True)
    reference_number = models.CharField(max_length=255, blank=True)

