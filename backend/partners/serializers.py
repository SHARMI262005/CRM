from rest_framework import serializers
from .models import PartnerProgram, PartnerProgramVersion, CommissionRule, Partner, Referral

class PartnerProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerProgram
        fields = '__all__'

class PartnerProgramVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerProgramVersion
        fields = '__all__'

class CommissionRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommissionRule
        fields = '__all__'

class PartnerSerializer(serializers.ModelSerializer):
    referred_lead_ids = serializers.SerializerMethodField()
    sponsor_display = serializers.SerializerMethodField()
    full_name = serializers.SerializerMethodField()
    metrics = serializers.SerializerMethodField()

    class Meta:
        model = Partner
        fields = '__all__'

    def get_full_name(self, obj):
        return obj.user.get_full_name() if obj.user else obj.partner_id

    def get_sponsor_display(self, obj):
        if obj.sponsor:
            name = obj.sponsor.user.get_full_name() if obj.sponsor.user else ''
            display = name if name else obj.sponsor.partner_id
            return f"{display} ({obj.sponsor.partner_id})"
        return None

    def get_referred_lead_ids(self, obj):
        leads = [ref.lead.lead_id for ref in obj.submitted_referrals.filter(lead__isnull=False)]
        return leads

    def get_metrics(self, obj):
        from commissions.models import Commission
        from django.db.models import Sum
        
        referrals = obj.submitted_referrals.all()
        leads_count = referrals.filter(lead__isnull=False, opportunity__isnull=True).count()
        opps_count = referrals.filter(opportunity__isnull=False).count()
        
        # Calculate total commission directly earned by this partner
        commissions = Commission.objects.filter(partner=obj)
        total_comm = commissions.aggregate(total=Sum('calculated_amount'))['total'] or 0.00
        
        return {
            "leads_count": leads_count,
            "opportunities_count": opps_count,
            "total_commission": float(total_comm)
        }

class ReferralSerializer(serializers.ModelSerializer):
    class Meta:
        model = Referral
        fields = '__all__'
        read_only_fields = ['submitting_partner', 'status', 'lead', 'opportunity']
