from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Sum, Q
from crm.models import Lead, Opportunity
from partners.models import Partner
import re


class ChatbotView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        message = request.data.get('message', '').strip().lower()
        if not message:
            return Response({'reply': 'Please type a message!'})

        reply = self.process_message(message)
        return Response({'reply': reply})

    def process_message(self, msg):
        # --- GREETINGS ---
        if any(w in msg for w in ['hello', 'hi', 'hey', 'namaste', 'good morning', 'good afternoon']):
            return ("👋 Hello! I'm your Bizentrix CRM Assistant.\n\n"
                    "I can help you with:\n"
                    "• 📊 **Pipeline & revenue stats**\n"
                    "• 👥 **Lead information**\n"
                    "• 🤝 **Partner & commission data**\n"
                    "• 🏆 **Opportunity insights**\n\n"
                    "Just ask me anything!")

        # --- LEADS ---
        if any(w in msg for w in ['lead', 'leads']):
            total = Lead.objects.count()
            new = Lead.objects.filter(status='NEW').count()
            qualified = Lead.objects.filter(status='QUALIFIED').count()
            recent = Lead.objects.order_by('-created_date').first()
            recent_info = f"\n🆕 Latest lead: **{recent.company_name}** ({recent.contact_name})" if recent else ""
            return (f"📋 **Lead Summary:**\n\n"
                    f"• Total Leads: **{total}**\n"
                    f"• New: **{new}**\n"
                    f"• Qualified: **{qualified}**\n"
                    f"{recent_info}")

        # --- PIPELINE / OPPORTUNITIES ---
        if any(w in msg for w in ['pipeline', 'opportunity', 'opportunities', 'deal', 'deals']):
            from django.db.models import Sum
            total = Opportunity.objects.count()
            active = Opportunity.objects.exclude(stage__in=['WON', 'LOST']).count()
            won = Opportunity.objects.filter(stage='WON').count()
            lost = Opportunity.objects.filter(stage='LOST').count()
            pipeline_val = Opportunity.objects.exclude(stage__in=['WON', 'LOST']).aggregate(t=Sum('estimated_value'))['t'] or 0
            stages = Opportunity.objects.values('stage').annotate(c=Count('id')).order_by('-c')
            stage_str = '\n'.join([f"  - {s['stage']}: {s['c']}" for s in stages])
            return (f"🎯 **Opportunity Pipeline:**\n\n"
                    f"• Total Opportunities: **{total}**\n"
                    f"• Active (in pipeline): **{active}**\n"
                    f"• Won ✅: **{won}**\n"
                    f"• Lost ❌: **{lost}**\n"
                    f"• Pipeline Value: **₹{pipeline_val:,.0f}**\n\n"
                    f"**By Stage:**\n{stage_str}")

        # --- REVENUE ---
        if any(w in msg for w in ['revenue', 'money', 'income', 'earning', 'sales']):
            from django.db.models import Sum
            revenue = Opportunity.objects.filter(stage='WON').aggregate(t=Sum('estimated_value'))['t'] or 0
            pipeline = Opportunity.objects.exclude(stage__in=['WON', 'LOST']).aggregate(t=Sum('estimated_value'))['t'] or 0
            won_count = Opportunity.objects.filter(stage='WON').count()
            return (f"💰 **Revenue Overview:**\n\n"
                    f"• Won Revenue: **₹{revenue:,.0f}**\n"
                    f"• Active Pipeline: **₹{pipeline:,.0f}**\n"
                    f"• Deals Closed: **{won_count}**\n\n"
                    f"💡 *Tip: View the full breakdown in Reports → Revenue Report*")

        # --- PARTNERS ---
        if any(w in msg for w in ['partner', 'partners', 'referral', 'commission']):
            total = Partner.objects.count()
            approved = Partner.objects.filter(status='APPROVED').count()
            pending = Partner.objects.filter(status='PENDING').count()
            return (f"🤝 **Partner Network:**\n\n"
                    f"• Total Partners: **{total}**\n"
                    f"• Approved ✅: **{approved}**\n"
                    f"• Pending Review ⏳: **{pending}**\n\n"
                    f"💡 *View partner details in the Partners module*")

        # --- HELP ---
        if any(w in msg for w in ['help', 'what can you do', 'features', 'commands']):
            return ("🤖 **I can answer questions like:**\n\n"
                    "• \"How many leads do we have?\"\n"
                    "• \"Show me the pipeline\"\n"
                    "• \"What is our revenue?\"\n"
                    "• \"How many partners are approved?\"\n"
                    "• \"Show me won opportunities\"\n"
                    "• \"What deals are in negotiation?\"\n\n"
                    "Just ask naturally!")

        # --- WON ---
        if 'won' in msg:
            from django.db.models import Sum
            won = Opportunity.objects.filter(stage='WON')
            count = won.count()
            val = won.aggregate(t=Sum('estimated_value'))['t'] or 0
            return (f"🏆 **Won Opportunities:**\n\n"
                    f"• Count: **{count} deals**\n"
                    f"• Total Value: **₹{val:,.0f}**\n\n"
                    f"Great work! 🎉")

        # --- NEGOTIATION ---
        if 'negoti' in msg:
            opps = Opportunity.objects.filter(stage='NEGOTIATION')
            count = opps.count()
            names = '\n'.join([f"  • {o.name}" for o in opps[:5]])
            return (f"⚖️ **Opportunities in Negotiation:**\n\n"
                    f"• Count: **{count}**\n"
                    + (f"\n{names}" if names else '') +
                    f"\n\n💡 *Follow up to close these deals!*")

        # --- FALLBACK ---
        return ("🤔 I didn't quite understand that. Here are some things I can help with:\n\n"
                "• **Leads** — ask about lead count, status, temperature\n"
                "• **Pipeline** — opportunities by stage and value\n"
                "• **Revenue** — won deals and earnings\n"
                "• **Partners** — partner network stats\n\n"
                "Try asking: *\"How many leads do we have?\"*")
