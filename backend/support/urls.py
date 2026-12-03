from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SupportTicketViewSet, TicketCommentViewSet

router = DefaultRouter()
router.register(r'tickets', SupportTicketViewSet)
router.register(r'comments', TicketCommentViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
