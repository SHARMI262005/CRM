import json
from django.db.models.signals import pre_save, post_save, post_delete
from django.dispatch import receiver
from django.forms.models import model_to_dict
from .models import Lead, Opportunity, AutomationRule
from audit.models import AuditLog
from partners.models import Partner
from core.middleware import get_current_user

# Models we want to audit
AUDIT_MODELS = [Lead, Opportunity, Partner]

_old_values = {}

def get_model_dict(instance):
    try:
        return model_to_dict(instance)
    except Exception:
        return {}

def serialize_val(val):
    import datetime
    import uuid
    from decimal import Decimal
    if isinstance(val, (datetime.date, datetime.datetime)):
        return val.isoformat()
    if isinstance(val, uuid.UUID):
        return str(val)
    if isinstance(val, Decimal):
        return float(val)
    return val

@receiver(pre_save)
def capture_old_values(sender, instance, **kwargs):
    if sender not in AUDIT_MODELS:
        return
    if instance.pk:
        try:
            old_instance = sender.objects.get(pk=instance.pk)
            _old_values[id(instance)] = get_model_dict(old_instance)
        except sender.DoesNotExist:
            _old_values[id(instance)] = {}
    else:
        _old_values[id(instance)] = {}

@receiver(post_save)
def log_changes_and_run_rules(sender, instance, created, **kwargs):
    if sender not in AUDIT_MODELS:
        return
        
    new_values = get_model_dict(instance)
    old_values = _old_values.pop(id(instance), {})
    
    old_serialized = {}
    new_serialized = {}
    
    if created:
        for k, v in new_values.items():
            if v: new_serialized[k] = serialize_val(v)
        action = 'CREATE'
    else:
        for k, v in new_values.items():
            old_v = old_values.get(k)
            if old_v != v:
                old_serialized[k] = serialize_val(old_v)
                new_serialized[k] = serialize_val(v)
        action = 'UPDATE'
        
    if old_serialized or new_serialized or created:
        AuditLog.objects.create(
            user=get_current_user(),
            action=action,
            model_name=sender.__name__,
            object_id=str(instance.pk),
            old_value=old_serialized,
            new_value=new_serialized
        )
        
    # Evaluate Automation Rules
    trigger_event = 'CREATE' if created else 'UPDATE'
    rules = AutomationRule.objects.filter(trigger_model=sender.__name__, trigger_event=trigger_event, is_active=True)
    for rule in rules:
        # Check conditions
        match = True
        for k, v in rule.conditions.items():
            if str(new_values.get(k, '')) != str(v):
                match = False
                break
        
        if match:
            execute_action(rule, instance)

@receiver(post_delete)
def log_delete(sender, instance, **kwargs):
    if sender not in AUDIT_MODELS:
        return
    AuditLog.objects.create(
        user=get_current_user(),
        action='DELETE',
        model_name=sender.__name__,
        object_id=str(instance.pk),
        old_value=get_model_dict(instance)
    )

def execute_action(rule, instance):
    payload = rule.action_payload
    # Prevent infinite loops by temporarily disabling signals if needed, or by checking if the field is ALREADY the target value
    if rule.action_type == 'ASSIGN_OWNER':
        owner_id = payload.get('owner_id')
        if owner_id and hasattr(instance, 'owner_id') and str(instance.owner_id) != str(owner_id):
            instance.owner_id = owner_id
            instance.save(update_fields=['owner'])
    elif rule.action_type == 'UPDATE_FIELD':
        field = payload.get('field')
        value = payload.get('value')
        if field and hasattr(instance, field) and str(getattr(instance, field)) != str(value):
            setattr(instance, field, value)
            instance.save(update_fields=[field])
