from decimal import Decimal
from .models import Commission
from partners.models import Partner, CommissionRule, PartnerProgramVersion

class CommissionEngine:
    """
    Core business logic for calculating multi-tier partner commissions.
    """
    
    @staticmethod
    def calculate_payout(opportunity, partner, referral=None, base_amount=None):
        """
        Takes a WON Opportunity, the originating Partner, the Referral, and an optional payment amount.
        Looks up the active CommissionRule and calculates the exact dollar amount.
        """
        try:
            program_version = PartnerProgramVersion.objects.first()
            if not program_version:
                return None
                
            # Use the provided base_amount (from payment), or fallback to opportunity value
            calc_base = base_amount if base_amount else opportunity.estimated_value
            if not calc_base:
                return None
                
            commissions = []
            
            rule_l1 = CommissionRule.objects.filter(program_version=program_version, level=1).first()
            rule_l2 = CommissionRule.objects.filter(program_version=program_version, level=2).first()
            
            l1_pct = rule_l1.percentage if rule_l1 else Decimal('5.0')
            l2_pct = rule_l2.percentage if rule_l2 else Decimal('1.0')
            
            if not partner.sponsor:
                # Roll up L2 percentage to L1 if no sponsor
                l1_pct += l2_pct
                l2_pct = Decimal('0.0')
                
            # Level 1: Direct Partner
            if l1_pct > 0:
                amt_l1 = (calc_base * l1_pct) / Decimal('100.0')
                c1 = Commission.objects.create(
                    referral=referral,
                    opportunity=opportunity,
                    partner=partner,
                    program_version=program_version,
                    rule=rule_l1,
                    base_amount=calc_base,
                    percentage=l1_pct,
                    calculated_amount=amt_l1,
                    status='CALCULATED'
                )
                commissions.append(c1)
                
            # Level 2: Sponsor Partner
            if partner.sponsor and l2_pct > 0:
                amt_l2 = (calc_base * l2_pct) / Decimal('100.0')
                c2 = Commission.objects.create(
                    referral=referral,
                    opportunity=opportunity,
                    partner=partner.sponsor,
                    program_version=program_version,
                    rule=rule_l2,
                    base_amount=calc_base,
                    percentage=l2_pct,
                    calculated_amount=amt_l2,
                    status='CALCULATED'
                )
                commissions.append(c2)
            
            return commissions
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            print(f"Commission calculation failed: {e}")
            return None
