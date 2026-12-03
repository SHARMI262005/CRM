from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    pan_number = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'is_active', 'password', 'pan_number']

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        pan_number = validated_data.pop('pan_number', None)
        user = super().create(validated_data)
        if password:
            user.set_password(password)
            user.save()
            
        if user.role == 'REFERRAL_PARTNER' and pan_number:
            from partners.models import Partner
            partner = Partner.objects.filter(user=user).first()
            if partner:
                partner.pan_number = pan_number
                partner.save()
                
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        pan_number = validated_data.pop('pan_number', None)
        user = super().update(instance, validated_data)
        if password:
            user.set_password(password)
            user.save()
            
        if user.role == 'REFERRAL_PARTNER' and pan_number is not None:
            from partners.models import Partner
            partner = Partner.objects.filter(user=user).first()
            if partner:
                partner.pan_number = pan_number
                partner.save()

        return user
