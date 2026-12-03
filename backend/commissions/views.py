from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Commission, Payout
from .serializers import CommissionSerializer, PayoutSerializer

class CommissionViewSet(viewsets.ModelViewSet):
    queryset = Commission.objects.none()
    serializer_class = CommissionSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Commission.objects.none()
        if user.is_staff or user.is_superuser:
            return Commission.objects.all()
        if hasattr(user, 'partner_profile'):
            return Commission.objects.filter(partner=user.partner_profile)
        return Commission.objects.none()

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
            
        commission = self.get_object()
        if commission.status != 'CALCULATED':
            return Response({'error': 'Only CALCULATED commissions can be approved.'}, status=status.HTTP_400_BAD_REQUEST)
            
        commission.status = 'APPROVED'
        commission.save()
        return Response({'status': 'Commission approved.'})

class PayoutViewSet(viewsets.ModelViewSet):
    queryset = Payout.objects.none()
    serializer_class = PayoutSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Payout.objects.none()
        if user.is_staff or user.is_superuser:
            return Payout.objects.all()
        if hasattr(user, 'partner_profile'):
            return Payout.objects.filter(partner=user.partner_profile)
        return Payout.objects.none()

    @action(detail=False, methods=['post'])
    def batch(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
            
        partner_id = request.data.get('partner_id')
        if not partner_id:
            return Response({'error': 'partner_id is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        approved_commissions = Commission.objects.filter(partner_id=partner_id, status='APPROVED')
        if not approved_commissions.exists():
            return Response({'error': 'No approved commissions for this partner'}, status=status.HTTP_400_BAD_REQUEST)
            
        from django.db.models import Sum
        total = approved_commissions.aggregate(Sum('calculated_amount'))['calculated_amount__sum']
        
        # In MVP, generating a simple random reference
        import random
        payout = Payout.objects.create(
            partner_id=partner_id,
            total_amount=total,
            status='PAID',
            reference_number=f"PAY-{random.randint(1000, 9999)}"
        )
        
        approved_commissions.update(status='PAID')
        return Response({'status': 'Payout created successfully', 'payout_id': payout.id})
