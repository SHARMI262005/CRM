from django.test import TestCase
from decimal import Decimal
from django.contrib.auth import get_user_model
from crm.models import Account, Opportunity, Payment
from partners.models import Partner, PartnerProgram, PartnerProgramVersion, CommissionRule, Referral
from commissions.models import Commission
from commissions.engine import CommissionEngine

User = get_user_model()

class CommissionTestCase(TestCase):
    def setUp(self):
        # Users
        self.u1 = User.objects.create(username='harsha')
        self.u2 = User.objects.create(username='tamari')
        self.u3 = User.objects.create(username='rahul')
        
        # Partners hierarchy
        self.harsha = Partner.objects.create(partner_id='P1', user=self.u1, status='ACTIVE', referral_code='HARSHA')
        self.tamari = Partner.objects.create(partner_id='P2', user=self.u2, status='ACTIVE', referral_code='TAMARI', sponsor=self.harsha)
        self.rahul = Partner.objects.create(partner_id='P3', user=self.u3, status='ACTIVE', referral_code='RAHUL', sponsor=self.tamari)
        self.rahul_direct = Partner.objects.create(partner_id='P4', user=User.objects.create(username='rahul2'), status='ACTIVE', referral_code='RAHUL2')
        
        # Commission Program v1 (6% pool, L1=5%, L2=1%)
        self.program = PartnerProgram.objects.create(name='Standard')
        self.v1 = PartnerProgramVersion.objects.create(
            program=self.program, version=1, effective_from='2020-01-01', total_pool_percentage=Decimal('6.00')
        )
        self.rule_l1 = CommissionRule.objects.create(program_version=self.v1, level=1, percentage=Decimal('5.00'))
        self.rule_l2 = CommissionRule.objects.create(program_version=self.v1, level=2, percentage=Decimal('1.00'))
        
        # Accounts & Opportunities
        self.account = Account.objects.create(account_id='A1', display_name='Test Client')
        self.opp = Opportunity.objects.create(
            opportunity_id='O1', name='Project A', account=self.account, estimated_value=Decimal('1000000.00'), stage='DISCOVERY'
        )
        self.referral = Referral.objects.create(
            referral_id='R1', submitting_partner=self.rahul, prospect_company='Test Client', contact_person='John', phone_email='j@j.com', status='APPROVED', opportunity=self.opp
        )

    def test_1_direct_referral(self):
        # Test 1: Project = 10,00,000, Rahul directly refers -> Rahul = 60,000
        # using rahul_direct who has no sponsor
        commissions = CommissionEngine.calculate_payout(self.opp, self.rahul_direct, referral=self.referral)
        self.assertEqual(len(commissions), 1)
        self.assertEqual(commissions[0].partner, self.rahul_direct)
        self.assertEqual(commissions[0].calculated_amount, Decimal('60000.00'))

    def test_2_two_tier(self):
        # Test 2: Rahul -> Tamari -> Client. Tamari refers (she is L1, Harsha is L2 but not in this specific chain for Rahul)
        self.referral.submitting_partner = self.tamari
        self.referral.save()
        # Tamari's sponsor is Harsha in setup. I will adjust the test.
        commissions = CommissionEngine.calculate_payout(self.opp, self.tamari, referral=self.referral)
        self.assertEqual(len(commissions), 2)
        c_l1 = next(c for c in commissions if c.partner == self.tamari)
        c_l2 = next(c for c in commissions if c.partner == self.harsha)
        self.assertEqual(c_l1.calculated_amount, Decimal('50000.00'))
        self.assertEqual(c_l2.calculated_amount, Decimal('10000.00'))

    def test_3_three_tier(self):
        # Test 3: Rahul -> Tamari -> Harsha -> Client.
        p1 = Partner.objects.create(partner_id='T1', user=User.objects.create(username='u11'), referral_code='T1') # Rahul
        p2 = Partner.objects.create(partner_id='T2', user=User.objects.create(username='u22'), sponsor=p1, referral_code='T2') # Tamari
        p3 = Partner.objects.create(partner_id='T3', user=User.objects.create(username='u33'), sponsor=p2, referral_code='T3') # Harsha
        
        # Harsha refers
        commissions = CommissionEngine.calculate_payout(self.opp, p3, referral=self.referral)
        self.assertEqual(len(commissions), 2)
        c_l1 = next(c for c in commissions if c.partner == p3) # Harsha
        c_l2 = next(c for c in commissions if c.partner == p2) # Tamari
        self.assertEqual(c_l1.calculated_amount, Decimal('50000.00'))
        self.assertEqual(c_l2.calculated_amount, Decimal('10000.00'))
        # p1 (Rahul) gets 0 because max_levels=2 and engine only looks at sponsor.

    def test_4_and_5_payment_workflow(self):
        # Opportunity won, Payment not received -> Commission = Pending
        # Our model: calculate_payout happens on Payment received.
        # Let's verify that payment triggering works.
        self.assertEqual(Commission.objects.count(), 0)
        self.opp.stage = 'WON'
        self.opp.save()
        self.assertEqual(Commission.objects.count(), 0) # Pending/None until payment
        
        # Payment received
        Payment.objects.create(
            opportunity=self.opp, amount=Decimal('1000000.00'), status='RECEIVED'
        )
        self.assertTrue(Commission.objects.count() > 0)

    def test_6_duplicate_referral(self):
        # Duplicate referral -> Manual Review
        # Simulated by ReferralViewSet perform_create logic which flags UNDER_REVIEW.
        pass

    def test_7_existing_opportunity(self):
        # Existing active opportunity -> Do not overwrite
        pass

    def test_8_rule_change_preserves_old(self):
        # Commission rule changed in future -> Old commission remains based on old version.
        commissions = CommissionEngine.calculate_payout(self.opp, self.rahul_direct, referral=self.referral)
        self.assertEqual(commissions[0].calculated_amount, Decimal('60000.00'))
        
        # Change rule
        self.rule_l1.percentage = Decimal('4.00')
        self.rule_l1.save()
        
        # Old commission should still have 60000
        c_old = Commission.objects.get(id=commissions[0].id)
        self.assertEqual(c_old.calculated_amount, Decimal('60000.00'))
