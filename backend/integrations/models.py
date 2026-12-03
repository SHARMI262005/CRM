from django.db import models

class IntegrationConfig(models.Model):
    SERVICE_CHOICES = (
        ('MAILCHIMP', 'Mailchimp'),
        ('QUICKBOOKS', 'QuickBooks'),
        ('SLACK', 'Slack'),
        ('ZENDESK', 'Zendesk'),
    )
    
    service_name = models.CharField(max_length=50, choices=SERVICE_CHOICES, unique=True)
    is_active = models.BooleanField(default=False)
    api_key = models.CharField(max_length=255, blank=True)
    api_secret = models.CharField(max_length=255, blank=True)
    webhook_url = models.CharField(max_length=255, blank=True)
    last_synced = models.DateTimeField(null=True, blank=True)

class WebhookSubscription(models.Model):
    target_url = models.URLField()
    event_type = models.CharField(max_length=100, help_text="e.g. opportunity.won, lead.created, * for all")
    is_active = models.BooleanField(default=True)
    secret_key = models.CharField(max_length=255, blank=True)
    
    def __str__(self):
        return f"{self.event_type} -> {self.target_url}"

class WebhookEvent(models.Model):
    event_type = models.CharField(max_length=100) # e.g. opportunity.won
    payload = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='PENDING') # PENDING, DELIVERED, FAILED
    
    def __str__(self):
        return f"{self.event_type} at {self.created_at}"
