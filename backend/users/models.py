from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        SUPER_ADMIN = 'SUPER_ADMIN', 'Super Administrator'
        DIRECTOR = 'DIRECTOR', 'Management / Director'
        SALES_MANAGER = 'SALES_MANAGER', 'Sales Manager'
        SALES_EXECUTIVE = 'SALES_EXECUTIVE', 'Sales Executive'
        FINANCE = 'FINANCE', 'Finance'
        PARTNER_MANAGER = 'PARTNER_MANAGER', 'Partner Manager'
        REFERRAL_PARTNER = 'REFERRAL_PARTNER', 'Referral Partner'

    role = models.CharField(
        max_length=50,
        choices=Role.choices,
        default=Role.SALES_EXECUTIVE,
    )
    
    phone = models.CharField(max_length=20, blank=True, null=True)

    def save(self, *args, **kwargs):
        internal_roles = [
            self.Role.SUPER_ADMIN,
            self.Role.DIRECTOR,
            self.Role.SALES_MANAGER,
            self.Role.SALES_EXECUTIVE,
            self.Role.FINANCE,
            self.Role.PARTNER_MANAGER
        ]
        
        if self.role in internal_roles:
            self.is_staff = True
        else:
            self.is_staff = False
            
        if self.role == self.Role.SUPER_ADMIN:
            self.is_superuser = True
            
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.username})"

from django.db.models.signals import post_save
from django.dispatch import receiver
import random
import string

@receiver(post_save, sender=User)
def create_partner_profile(sender, instance, created, **kwargs):
    if instance.role == User.Role.REFERRAL_PARTNER:
        from partners.models import Partner
        if not Partner.objects.filter(user=instance).exists():
            code = "".join(random.choices(string.ascii_uppercase + string.digits, k=8))
            Partner.objects.create(
                user=instance,
                partner_id=f"BZX-PT-{instance.id}",
                referral_code=f"PARTNER-{code}",
                status='ACTIVE'
            )
