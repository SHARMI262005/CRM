from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import SupportTicket
from notifications.models import Notification

@receiver(post_save, sender=SupportTicket)
def support_ticket_automation(sender, instance, created, **kwargs):
    if created and instance.priority in ['HIGH', 'URGENT']:
        # 1. Create a notification for the support manager immediately on urgent tickets
        Notification.objects.create(
            user_id=1,
            title="URGENT Ticket Created!",
            message=f"New {instance.priority} priority ticket: {instance.subject}",
            action_url=f"/support/{instance.id}"
        )
