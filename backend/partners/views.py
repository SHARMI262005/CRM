from rest_framework import viewsets, status, filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PartnerProgram, PartnerProgramVersion, CommissionRule, Partner, Referral
from .serializers import PartnerProgramSerializer, PartnerProgramVersionSerializer, CommissionRuleSerializer, PartnerSerializer, ReferralSerializer

class PartnerProgramViewSet(viewsets.ModelViewSet):
    queryset = PartnerProgram.objects.all()
    serializer_class = PartnerProgramSerializer

class PartnerProgramVersionViewSet(viewsets.ModelViewSet):
    queryset = PartnerProgramVersion.objects.all()
    serializer_class = PartnerProgramVersionSerializer

class CommissionRuleViewSet(viewsets.ModelViewSet):
    queryset = CommissionRule.objects.all()
    serializer_class = CommissionRuleSerializer

class PartnerViewSet(viewsets.ModelViewSet):
    queryset = Partner.objects.none()
    serializer_class = PartnerSerializer
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['partner_id', 'company_name', 'referral_code', 'user__username', 'user__email']
    filterset_fields = ['status']
    
    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Partner.objects.none()
            
        if user.is_staff or user.is_superuser:
            return Partner.objects.all()
            
        if hasattr(user, 'partner_profile'):
            return Partner.objects.filter(id=user.partner_profile.id)
            
        return Partner.objects.none()
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
        partner = self.get_object()
        if partner.status == 'APPROVED':
            return Response({'status': 'Already approved'})
            
        partner.status = 'APPROVED'
        if not partner.referral_code:
            import random
            import string
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
            partner.referral_code = f"PARTNER-{code}"
            
        partner.save()
        return Response({'status': 'Partner approved', 'referral_code': partner.referral_code})

class ReferralViewSet(viewsets.ModelViewSet):
    queryset = Referral.objects.none() # Base for router
    serializer_class = ReferralSerializer
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['referral_id', 'prospect_company', 'phone_email']
    filterset_fields = ['status']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Referral.objects.none()
            
        if user.is_staff or user.is_superuser:
            return Referral.objects.all()
            
        if hasattr(user, 'partner_profile'):
            return Referral.objects.filter(submitting_partner=user.partner_profile)
            
        return Referral.objects.none()

    def perform_create(self, serializer):
        from crm.models import Lead, Opportunity
        from django.db.models import Q
        
        prospect_company = serializer.validated_data.get('prospect_company', '')
        phone_email = serializer.validated_data.get('phone_email', '')
        
        # 1. Duplicate Detection Check
        duplicate_lead = Lead.objects.filter(
            Q(company_name__icontains=prospect_company) | 
            Q(email__icontains=phone_email) | 
            Q(phone__icontains=phone_email)
        ).exists()
        
        duplicate_opp = Opportunity.objects.filter(
            Q(name__icontains=prospect_company) | 
            Q(account__legal_name__icontains=prospect_company)
        ).exists()
        
        status = 'SUBMITTED'
        if duplicate_lead or duplicate_opp:
            status = 'UNDER_REVIEW' # Flagged due to potential duplicate
            
        # Ensure submitting_partner is automatically set to the logged-in partner
        partner = None
        user = self.request.user
        if hasattr(user, 'partner_profile'):
            partner = user.partner_profile
        elif 'submitting_partner' in serializer.validated_data:
            partner = serializer.validated_data['submitting_partner']
            
        serializer.save(submitting_partner=partner, status=status)
