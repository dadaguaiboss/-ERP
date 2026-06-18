# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.tests import tagged

from odoo.addons.payment_payu.tests.common import PayuCommon


@tagged("post_install", "-at_install")
class TestPaymentProvider(PayuCommon):
    def test_signature_calculation_for_incoming_data(self):
        """Test that the calculated signature matches the expected signature for outgoing data."""
        calculated_signature = self.provider._payu_generate_signature(self.payment_data, "webhook")
        expected_signature = "8b4dea378f62cdbfcd740397591597b32d05d8904aa3fb362deb0ac612c169d6dc25d7b8cba6c64203dca1ab462adddc87b2a99fda13b7181624b6e811cb1394"
        self.assertEqual(calculated_signature, expected_signature)
