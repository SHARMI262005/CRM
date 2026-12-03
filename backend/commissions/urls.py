from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CommissionViewSet, PayoutViewSet

router = DefaultRouter()
router.register(r'commissions', CommissionViewSet)
router.register(r'payouts', PayoutViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
