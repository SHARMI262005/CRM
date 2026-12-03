from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PartnerProgramViewSet, PartnerProgramVersionViewSet, CommissionRuleViewSet, PartnerViewSet, ReferralViewSet

router = DefaultRouter()
router.register(r'programs', PartnerProgramViewSet)
router.register(r'versions', PartnerProgramVersionViewSet)
router.register(r'rules', CommissionRuleViewSet)
router.register(r'partners', PartnerViewSet)
router.register(r'referrals', ReferralViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
