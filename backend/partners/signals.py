from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Referral
from crm.models import Lead

@receiver(post_save, sender=Referral)
def referral_approved_automation(sender, instance, created, **kwargs):
    # When a referral is APPROVED and doesn't already have a Lead, create one
    if not created and instance.status == 'APPROVED' and not instance.lead:
        import random
        new_lead_id = f"LD-REF-{random.randint(1000, 9999)}"
        
        lead = Lead.objects.create(
            lead_id=new_lead_id,
            company_name=instance.prospect_company,
            contact_name=instance.contact_person,
            phone=instance.phone_email, # Simple mapping for MVP
            requirement=instance.requirement,
            status='NEW',
            source='Partner Referral'
        )
        
        # Link the lead back to the referral
        instance.lead = lead
        # Auto-move status to LEAD_CREATED
        instance.status = 'LEAD_CREATED'
        instance.save()
