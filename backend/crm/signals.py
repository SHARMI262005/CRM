from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Opportunity, Payment
from notifications.models import Notification

@receiver(post_save, sender=Opportunity)
def opportunity_won_automation(sender, instance, created, **kwargs):
    # If the opportunity is updated to WON, trigger automations
    if not created and instance.stage == 'WON':
        # 1. Create a notification for the admin/sales manager
        Notification.objects.create(
            user_id=1,  # Sending to superuser for demo purposes
            title="Opportunity Won!",
            message=f"Deal '{instance.name}' worth {instance.estimated_value} has been closed won! Waiting for payment.",
            action_url=f"/opportunities/{instance.id}"
        )

@receiver(post_save, sender=Payment)
def payment_received_automation(sender, instance, created, **kwargs):
    if instance.status == 'RECEIVED':
        from commissions.engine import CommissionEngine
        from partners.models import Referral
        
        # In a real scenario, we check if this opportunity came from a referral
        # For MVP, we will find any referral linked to this opportunity
        referral = Referral.objects.filter(opportunity=instance.opportunity, status__in=['APPROVED', 'WON', 'OPPORTUNITY']).first()
        if referral and referral.submitting_partner:
            # We pass the payment amount as the base for commission calculation (partial or full)
            # The CommissionEngine needs to be updated to accept a payment/amount
            CommissionEngine.calculate_payout(instance.opportunity, referral.submitting_partner, referral=referral, base_amount=instance.amount)
