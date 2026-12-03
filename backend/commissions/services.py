from decimal import Decimal
from django.utils import timezone
from commissions.models import Commission
from partners.models import Referral, CommissionRule

class CommissionEngine:
    @staticmethod
    def calculate_for_opportunity(opportunity):
        referral = getattr(opportunity, 'originating_referral', None)
        # Using .first() if it's a related manager
        if hasattr(referral, 'first'):
            referral = referral.first()
            
        if not referral:
            return {"status": "skipped", "reason": "No referral attached"}
            
        if opportunity.stage != 'WON':
            return {"status": "skipped", "reason": "Opportunity not won yet"}
            
        if Commission.objects.filter(opportunity=opportunity).exists():
            return {"status": "skipped", "reason": "Commissions already calculated"}
            
        direct_partner = referral.submitting_partner
        program_version = direct_partner.active_program_version
        
        if not program_version:
            return {"status": "failed", "reason": "No active program version for partner"}
            
        base_amount = opportunity.estimated_value
        created_commissions = []
        
        # 5. Apply Direct Partner Rule (Level 1)
        direct_rule = CommissionRule.objects.filter(program_version=program_version, level=1).first()
        if direct_rule:
            # 1. Lead-specific Custom Rate (Highest priority)
            # 2. Partner-specific Custom Rate
            # 3. Global Default Rate (Lowest priority)
            lead_rate = referral.lead.custom_commission_rate if (referral and getattr(referral, 'lead', None)) else None
            
            if lead_rate is not None:
                direct_percentage = lead_rate
            elif direct_partner.custom_commission_rate is not None:
                direct_percentage = direct_partner.custom_commission_rate
            else:
                direct_percentage = direct_rule.percentage
            
            calc_amount = (base_amount * direct_percentage) / Decimal('100.0')
            comm = Commission.objects.create(
                referral=referral,
                opportunity=opportunity,
                partner=direct_partner,
                program_version=program_version,
                rule=direct_rule,
                base_amount=base_amount,
                percentage=direct_percentage,
                calculated_amount=calc_amount,
                status='CALCULATED'
            )
            created_commissions.append(comm)
            
        # 6. Apply Sponsor Partner Rule (Level 2) - Multi-level
        sponsor_partner = direct_partner.sponsor
        if sponsor_partner and program_version.max_levels >= 2:
            sponsor_rule = CommissionRule.objects.filter(program_version=program_version, level=2).first()
            if sponsor_rule:
                lead_sponsor_rate = referral.lead.sponsor_custom_rate if (referral and getattr(referral, 'lead', None)) else None
                
                if lead_sponsor_rate is not None:
                    sponsor_percentage = lead_sponsor_rate
                else:
                    sponsor_percentage = sponsor_rule.percentage
                
                calc_amount = (base_amount * sponsor_percentage) / Decimal('100.0')
                comm = Commission.objects.create(
                    referral=referral,
                    opportunity=opportunity,
                    partner=sponsor_partner,
                    program_version=program_version,
                    rule=sponsor_rule,
                    base_amount=base_amount,
                    percentage=sponsor_percentage,
                    calculated_amount=calc_amount,
                    status='CALCULATED'
                )
                created_commissions.append(comm)
                
        # 7. Update Referral Status
        referral.status = 'COMMISSION_ELIGIBLE'
        referral.save()
        
        return {
            "status": "success", 
            "commissions_created": len(created_commissions),
            "total_payout": sum(c.calculated_amount for c in created_commissions)
        }
