from django.contrib import admin
from django.apps import apps
from .models import AutomationRule


class AutomationRuleAdmin(admin.ModelAdmin):
    list_display = ('name', 'trigger_model', 'trigger_event', 'action_type', 'is_active', 'created_at')
    list_filter = ('trigger_model', 'trigger_event', 'action_type', 'is_active')
    search_fields = ('name',)


# Dynamically register all crm models; use custom admin for known ones
CUSTOM_ADMINS = {
    'AutomationRule': AutomationRuleAdmin,
}

try:
    app = apps.get_app_config('crm')
    for model_name, model in app.models.items():
        admin_class = CUSTOM_ADMINS.get(model.__name__, admin.ModelAdmin)
        try:
            admin.site.register(model, admin_class)
        except admin.sites.AlreadyRegistered:
            pass
except Exception:
    pass
