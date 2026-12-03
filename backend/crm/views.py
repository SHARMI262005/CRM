from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum
from .models import Account, Contact, Lead, Opportunity, Product, Activity, Task, Proposal, AutomationRule, Document, CommissionDispute, PartnerRegistrationApplication
from audit.models import AuditLog
from .serializers import AccountSerializer, ContactSerializer, LeadSerializer, OpportunitySerializer, ProductSerializer, ActivitySerializer, TaskSerializer, ProposalSerializer, AutomationRuleSerializer, AuditLogSerializer, DocumentSerializer, CommissionDisputeSerializer, PartnerRegistrationApplicationSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from .permissions import CRMRolePermission, IsAdminOrDirectorReadOnly

class AccountViewSet(viewsets.ModelViewSet):
    queryset = Account.objects.none()
    serializer_class = AccountSerializer
    permission_classes = [CRMRolePermission]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['name', 'industry', 'website']
    filterset_fields = ['industry', 'account_type']
    
    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Account.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Account.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Account.objects.filter(owner=user)
        return Account.objects.none()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        old_stage = self.get_object().stage
        instance = serializer.save()
        
        # Commission Engine Trigger
        if old_stage != 'WON' and instance.stage == 'WON':
            try:
                from commissions.services import CommissionEngine
                CommissionEngine.calculate_for_opportunity(instance)
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.error(f"Commission engine failed: {str(e)}")

class ContactViewSet(viewsets.ModelViewSet):
    queryset = Contact.objects.none()
    serializer_class = ContactSerializer
    permission_classes = [CRMRolePermission]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['first_name', 'last_name', 'email', 'phone']
    filterset_fields = ['account']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Contact.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Contact.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Contact.objects.filter(account__owner=user)
        return Contact.objects.none()

class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.none()
    serializer_class = LeadSerializer
    permission_classes = [CRMRolePermission]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['lead_id', 'first_name', 'last_name', 'company_name', 'email', 'phone']
    filterset_fields = ['status', 'source']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Lead.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Lead.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Lead.objects.filter(assigned_to=user)
        return Lead.objects.none()

    def perform_create(self, serializer):
        serializer.save(assigned_to=self.request.user)

    @action(detail=True, methods=['post'])
    def convert_and_win(self, request, pk=None):
        lead = self.get_object()
        
        if lead.status == 'CONVERTED':
            return Response({'error': 'Lead is already converted'}, status=status.HTTP_400_BAD_REQUEST)
            
        referral = lead.originating_referral.first()
        if not referral:
            return Response({'error': 'Lead must be attached to a referral to generate commission'}, status=status.HTTP_400_BAD_REQUEST)
            
        from crm.models import Opportunity, Account
        import uuid
        acc, _ = Account.objects.get_or_create(
            display_name=lead.company_name,
            defaults={
                'account_id': f"ACC-{uuid.uuid4().hex[:6].upper()}", 
                'account_type': 'CUSTOMER',
                'legal_name': lead.company_name
            }
        )
        opp = Opportunity.objects.create(
            opportunity_id=f"OPP-{uuid.uuid4().hex[:6].upper()}",
            name=f"{lead.company_name} - {lead.requirement or 'Deal'}",
            account=acc,
            estimated_value=lead.estimated_budget or 0,
            stage='WON'
        )
        
        referral.opportunity = opp
        referral.status = 'WON'
        referral.save()
        
        lead.status = 'CONVERTED'
        lead.save()
        
        from commissions.services import CommissionEngine
        result = CommissionEngine.calculate_for_opportunity(opp)
        
        return Response({'message': 'Lead converted and commission calculated', 'commission_result': result})

class OpportunityViewSet(viewsets.ModelViewSet):
    queryset = Opportunity.objects.none()
    serializer_class = OpportunitySerializer
    permission_classes = [CRMRolePermission]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['opportunity_id', 'name', 'account__name']
    filterset_fields = ['stage']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Opportunity.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            qs = Opportunity.objects.all()
        elif role == 'FINANCE':
            qs = Opportunity.objects.filter(stage='WON')
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            qs = Opportunity.objects.filter(owner=user)
        else:
            qs = Opportunity.objects.none()
            
        return qs.order_by('-created_date')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        old_stage = self.get_object().stage
        instance = serializer.save()
        
        # Commission Engine Trigger
        if old_stage != 'WON' and instance.stage == 'WON':
            try:
                from commissions.services import CommissionEngine
                CommissionEngine.calculate_for_opportunity(instance)
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.error(f"Commission engine failed: {str(e)}")

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated] # Products are global configs

class ActivityViewSet(viewsets.ModelViewSet):
    queryset = Activity.objects.none()
    serializer_class = ActivitySerializer
    permission_classes = [CRMRolePermission]
    
    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Activity.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Activity.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Activity.objects.filter(assigned_to=user)
        return Activity.objects.none()

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.none()
    serializer_class = TaskSerializer
    permission_classes = [CRMRolePermission]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Task.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Task.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Task.objects.filter(assigned_to=user)
        return Task.objects.none()

class ProposalViewSet(viewsets.ModelViewSet):
    queryset = Proposal.objects.none()
    serializer_class = ProposalSerializer
    permission_classes = [CRMRolePermission]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated: return Proposal.objects.none()
        role = getattr(user, 'role', '')
        if role in ['SUPER_ADMIN', 'DIRECTOR', 'SALES_MANAGER', 'PARTNER_MANAGER']:
            return Proposal.objects.all()
        elif role in ['SALES_EXECUTIVE', 'REFERRAL_PARTNER']:
            return Proposal.objects.filter(opportunity__owner=user)
        return Proposal.objects.none()

class AutomationRuleViewSet(viewsets.ModelViewSet):
    queryset = AutomationRule.objects.all()
    serializer_class = AutomationRuleSerializer
    permission_classes = [IsAdminOrDirectorReadOnly]

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().order_by('-timestamp')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminOrDirectorReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['model_name', 'action', 'user']
    search_fields = ['object_id', 'model_name']

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['account', 'opportunity']

class CommissionDisputeViewSet(viewsets.ModelViewSet):
    queryset = CommissionDispute.objects.none()
    queryset = CommissionDispute.objects.all()
    serializer_class = CommissionDisputeSerializer
    permission_classes = [CRMRolePermission]

class PartnerRegistrationApplicationViewSet(viewsets.ModelViewSet):
    queryset = PartnerRegistrationApplication.objects.all()
    serializer_class = PartnerRegistrationApplicationSerializer
    permission_classes = [permissions.AllowAny] # Public facing


def dashboard_template_view(request):
    from django.shortcuts import render
    from .models import Lead, Opportunity
    from django.db.models import Sum
    total_leads = Lead.objects.count()
    total_opps = Opportunity.objects.count()
    won_opps = Opportunity.objects.filter(stage='WON').count()
    revenue_agg = Opportunity.objects.filter(stage='WON').aggregate(total_revenue=Sum('estimated_value'))
    revenue = revenue_agg['total_revenue'] or 0.00
    
    context = {
        'total_leads': total_leads,
        'total_opps': total_opps,
        'won_opps': won_opps,
        'revenue': revenue
    }
    return render(request, 'crm/dashboard.html', context)

def accounts_template_view(request):
    from django.shortcuts import render
    from .models import Account
    accounts = Account.objects.all()
    return render(request, 'crm/accounts.html', {'accounts': accounts})

def leads_template_view(request):
    from django.shortcuts import render
    from .models import Lead
    leads = Lead.objects.all()
    return render(request, 'crm/leads.html', {'leads': leads})


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import OTPVerification
import random
import datetime
from django.utils import timezone

@api_view(['POST'])
@permission_classes([AllowAny])
def send_otp(request):
    email = request.data.get('email')
    if not email:
        return Response({'error': 'Email is required'}, status=400)
    
    otp_code = str(random.randint(100000, 999999))
    
    # Store or update OTP
    otp_obj, created = OTPVerification.objects.update_or_create(
        email=email,
        defaults={'otp_code': otp_code, 'is_verified': False, 'created_at': timezone.now()}
    )
    
    # Print to console for backup
    print("="*50)
    print(f"OTP FOR {email}: {otp_code}")
    print("="*50)
    
    # Send actual email
    try:
        from django.conf import settings
        from django.core.mail import send_mail
        send_mail(
            subject=f'Bizentrix Partner Network - OTP Verification [{otp_code}___{random.randint(100,999)}]',
            message=f'Your OTP for Partner Registration is: {otp_code}\n\nPlease enter this code to verify your email address.',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception as e:
        print(f"Failed to send email: {e}")
        # Even if email fails, we let them proceed if they read it from console during dev

    
    return Response({'message': 'OTP sent successfully'})

@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp(request):
    email = request.data.get('email')
    otp_code = request.data.get('otp')
    
    if not email or not otp_code:
        return Response({'error': 'Email and OTP are required'}, status=400)
        
    try:
        otp_obj = OTPVerification.objects.get(email=email, otp_code=otp_code)
        # Optional: check if expired (e.g., 10 mins)
        time_diff = timezone.now() - otp_obj.created_at
        if time_diff.total_seconds() > 600:
            return Response({'error': 'OTP expired'}, status=400)
            
        otp_obj.is_verified = True
        otp_obj.save()
        return Response({'message': 'OTP verified successfully'})
    except OTPVerification.DoesNotExist:
        return Response({'error': 'Invalid OTP or Email'}, status=400)
