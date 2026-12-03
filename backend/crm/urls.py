from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DocumentViewSet, CommissionDisputeViewSet, PartnerRegistrationApplicationViewSet, AccountViewSet, ContactViewSet, LeadViewSet, OpportunityViewSet, ProductViewSet, ActivityViewSet, TaskViewSet, ProposalViewSet, AutomationRuleViewSet, AuditLogViewSet
from .analytics_views import DashboardAnalyticsView
from .chatbot_view import ChatbotView

router = DefaultRouter()
router.register(r'accounts', AccountViewSet)
router.register(r'contacts', ContactViewSet)
router.register(r'leads', LeadViewSet)
router.register(r'opportunities', OpportunityViewSet)
router.register(r'products', ProductViewSet)
router.register(r'activities', ActivityViewSet)
router.register(r'tasks', TaskViewSet)
router.register(r'proposals', ProposalViewSet)
router.register(r'automation-rules', AutomationRuleViewSet)
router.register(r'audit-logs', AuditLogViewSet)

router.register(r'documents', DocumentViewSet)
router.register(r'commission-disputes', CommissionDisputeViewSet)
router.register(r'partner-applications', PartnerRegistrationApplicationViewSet)

urlpatterns = [
    path('dashboard-stats/', DashboardAnalyticsView.as_view(), name='dashboard-stats'),
    path('dashboard/', DashboardAnalyticsView.as_view(), name='dashboard'),
    path('chatbot/', ChatbotView.as_view(), name='chatbot'),
    path('send-otp/', __import__('crm.views', fromlist=['send_otp']).send_otp, name='send-otp'),
    path('verify-otp/', __import__('crm.views', fromlist=['verify_otp']).verify_otp, name='verify-otp'),
    path('', include(router.urls)),
]


