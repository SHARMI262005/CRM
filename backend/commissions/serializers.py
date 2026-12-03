from rest_framework import serializers
from .models import Commission, Payout

class CommissionSerializer(serializers.ModelSerializer):
    partner_pan = serializers.CharField(source='partner.pan_number', read_only=True)
    partner_id_code = serializers.CharField(source='partner.partner_id', read_only=True)
    partner_name = serializers.CharField(source='partner.user.get_full_name', read_only=True)
    opportunity_name = serializers.CharField(source='opportunity.name', read_only=True)

    class Meta:
        model = Commission
        fields = '__all__'

class PayoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payout
        fields = '__all__'

