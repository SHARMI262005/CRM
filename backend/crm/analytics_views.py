from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Count, Sum, F, ExpressionWrapper, FloatField
from crm.models import Lead, Opportunity

class DashboardAnalyticsView(APIView):
    def get(self, request):
        total_leads = Lead.objects.count()
        total_opps = Opportunity.objects.count()
        won_opps = Opportunity.objects.filter(stage='WON').count()
        
        # Aggregate revenue from Won opportunities
        revenue_agg = Opportunity.objects.filter(stage='WON').aggregate(total_revenue=Sum('estimated_value'))
        revenue = revenue_agg['total_revenue'] or 0.00
        
        # Total Pipeline (exclude Won/Lost)
        active_opps = Opportunity.objects.exclude(stage__in=['WON', 'LOST'])
        pipeline_agg = active_opps.aggregate(total=Sum('estimated_value'))
        total_pipeline = pipeline_agg['total'] or 0.00
        
        # Weighted Pipeline
        weighted_agg = active_opps.annotate(
            weighted=ExpressionWrapper(F('estimated_value') * F('probability') / 100.0, output_field=FloatField())
        ).aggregate(total_weighted=Sum('weighted'))
        weighted_pipeline = weighted_agg['total_weighted'] or 0.00
        
        # Pipeline Data
        pipeline_data = list(Opportunity.objects.values('stage').annotate(count=Count('id')))
        
        return Response({
            "total_leads": total_leads,
            "opportunities": total_opps,
            "won_opportunities": won_opps,
            "revenue": revenue,
            "total_pipeline": total_pipeline,
            "weighted_pipeline": weighted_pipeline,
            "pipeline_data": pipeline_data
        })
