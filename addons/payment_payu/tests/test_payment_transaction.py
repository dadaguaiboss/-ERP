# Part of Odoo. See LICENSE file for full copyright and licensing details.

from unittest.mock import patch

from odoo.tests import tagged
from odoo.tools import mute_logger
from odoo.tools.urls import urljoin

from odoo.addons.payment import utils as payment_utils
from odoo.addons.payment.tests.http_common import PaymentHttpCommon
from odoo.addons.payment_payu import const
from odoo.addons.payment_payu.tests.common import PayuCommon


@tagged("post_install", "-at_install")
class TestPaymentTransaction(PayuCommon, PaymentHttpCommon):
    def test_no_item_missing_from_payload(self):
        """Test that all items are present in the payload."""
        inr_currency = (
            self
            .env["res.currency"]
            .with_context(active_test=False)
            .search([("name", "=", "INR")], limit=1)
        )
        tx = self._create_transaction(flow="redirect", currency_id=inr_currency.id)
        payload = tx._payu_prepare_request_payload()
        base_url = tx.provider_id.get_base_url()
        return_url = urljoin(base_url, const.PAYMENT_RETURN_ROUTE)
        webhook_url = urljoin(base_url, const.WEBHOOK_ROUTE)
        first_name, last_name = payment_utils.split_partner_name(tx.partner_name)
        self.assertDictEqual(
            payload,
            {
                "key": tx.provider_id.payu_key_id,
                "txnid": tx.reference,
                "amount": str(tx.amount),
                "productinfo": "Odoo Payment",
                "firstname": first_name,
                "lastname": last_name,
                "email": tx.partner_email,
                "phone": tx.partner_phone,
                "surl": return_url,
                "furl": return_url,
                "partner_webhook_success": webhook_url,
                "partner_webhook_failure": webhook_url,
                "enforce_paymethod": const.PAYMENT_METHODS_MAPPING.get(tx.payment_method_code, ""),
                "hash": tx.provider_id._payu_generate_signature(payload),
            },
        )

    @mute_logger("odoo.addons.payment.models.payment_transaction")
    def test_no_input_missing_from_redirect_form(self):
        """Test that the `api_url` key is not omitted from the rendering values."""
        tx = self._create_transaction("redirect")
        with patch(
            "odoo.addons.payment_payu.models.payment_transaction.PaymentTransaction"
            "._get_specific_rendering_values",
            return_value={"api_url": "https://dummy.com"},
        ):
            processing_values = tx._get_processing_values()
        form_info = self._extract_values_from_html_form(processing_values["redirect_form_html"])
        self.assertEqual(form_info["action"], "https://dummy.com")
        self.assertEqual(form_info["method"], "post")
        self.assertDictEqual(form_info["inputs"], {})

    def test_extract_reference_finds_reference(self):
        """Test that the transaction reference is found in the payment data."""
        tx = self._create_transaction("redirect")
        reference = self.env["payment.transaction"]._extract_reference("payu", self.payment_data)
        self.assertEqual(tx.reference, reference)

    def test_extract_amount_data_returns_amount_and_currency(self):
        """Test that the amount and currency are returned from the payment data."""
        inr_currency = (
            self
            .env["res.currency"]
            .with_context(active_test=False)
            .search([("name", "=", "INR")], limit=1)
        )
        tx = self._create_transaction(flow="redirect", currency_id=inr_currency.id)
        amount_data = tx._extract_amount_data(self.payment_data)
        self.assertDictEqual(
            amount_data, {"amount": self.amount, "currency_code": tx.currency_id.name}
        )

    def test_apply_updates_confirms_transaction(self):
        """Test that the transaction state is set to 'done' when the payment data indicate a
        successful payment."""
        tx = self._create_transaction("redirect")
        tx._apply_updates(self.payment_data)
        self.assertEqual(tx.state, "done")

    def test_apply_updates_fails_transaction(self):
        """Test that the transaction state is set to 'error' when the payment data indicate a
        payment failure."""
        tx = self._create_transaction("redirect")
        tx._apply_updates({"status": "failure"})
        self.assertEqual(tx.state, "error")
