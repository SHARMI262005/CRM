from rest_framework import serializers
from .models import Account, Contact, Lead, Opportunity, Product, Activity, Task, Proposal

class AccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = '__all__'

class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = '__all__'

class LeadSerializer(serializers.ModelSerializer):
    partner_id = serializers.SerializerMethodField()
    
    class Meta:
        model = Lead
        fields = '__all__'
        
    def get_partner_id(self, obj):
        ref = obj.originating_referral.first()
        if ref and ref.submitting_partner:
            return ref.submitting_partner.partner_id
        return None

class OpportunitySerializer(serializers.ModelSerializer):
    weighted_value = serializers.SerializerMethodField()
    days_in_stage = serializers.SerializerMethodField()
    partner_id = serializers.SerializerMethodField()
    lead_id = serializers.SerializerMethodField()
    lead_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Opportunity
        fields = '__all__'
        
    def get_weighted_value(self, obj):
        if obj.estimated_value and obj.probability:
            return (obj.estimated_value * obj.probability) / 100
        return 0.00

    def get_days_in_stage(self, obj):
        from django.utils import timezone
        if obj.stage_updated_date:
            return (timezone.now() - obj.stage_updated_date).days
        return 0

    def get_partner_id(self, obj):
        referral = obj.originating_referral.first()
        if referral and referral.submitting_partner:
            return referral.submitting_partner.partner_id
        return None

    def get_lead_id(self, obj):
        referral = obj.originating_referral.first()
        if referral and getattr(referral, 'lead', None):
            return referral.lead.lead_id
        return None
        
    def get_lead_name(self, obj):
        referral = obj.originating_referral.first()
        if referral and getattr(referral, 'lead', None):
            return referral.lead.company_name
        return None

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = '__all__'

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = '__all__'

class ProposalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proposal
        fields = '__all__'
from rest_framework import serializers
from .models import AutomationRule
from audit.models import AuditLog

class AutomationRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = AutomationRule
        fields = '__all__'

class AuditLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = AuditLog
        fields = '__all__'

from .models import Document, CommissionDispute, PartnerRegistrationApplication

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = '__all__'

class CommissionDisputeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommissionDispute
        fields = '__all__'

class PartnerRegistrationApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerRegistrationApplication
        fields = '__all__'
