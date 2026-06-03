# Part of Odoo. See LICENSE file for full copyright and licensing details.

import hashlib
from urllib.parse import urlencode

from odoo import api, fields, models
from odoo.exceptions import ValidationError
from odoo.http import request
from odoo.tools.urls import urljoin

from odoo.addons.payment_payu import const


class PaymentProvider(models.Model):
    _inherit = "payment.provider"

    code = fields.Selection(selection_add=[("payu", "PayU")], ondelete={"payu": "set default"})
    payu_key_id = fields.Char(string="PayU Key Id", copy=False, groups="base.group_system")
    payu_merchant_salt = fields.Char(
        string="PayU Merchant Salt", copy=False, groups="base.group_system"
    )

    # === CONSTRAINT METHODS === #

    @api.constrains("state")
    def _check_payu_credentials_are_set_before_enabling(self):
        """Check that the PayU credentials are valid when the provider is enabled.

        :raise ValidationError: If the PayU credentials are not set.
        """
        for provider in self.filtered(lambda p: p.code == "payu" and p.state != "disabled"):
            if not provider.payu_key_id or not provider.payu_merchant_salt:
                raise ValidationError(
                    self.env._(
                        'PayU credentials are missing. Click the "Connect" button to set up'
                        " your account."
                    )
                )

    # === COMPUTE METHODS === #

    def _get_supported_currencies(self):
        """Override of `payment` to return the supported currencies."""
        supported_currencies = super()._get_supported_currencies()
        if self.code == "payu":
            supported_currencies = supported_currencies.filtered(
                lambda c: c.name in const.SUPPORTED_CURRENCIES
            )
        return supported_currencies

    # === CRUD METHODS === #

    def _get_default_payment_method_codes(self):
        """Override of `payment` to return the default payment method codes."""
        self.ensure_one()
        if self.code != "payu":
            return super()._get_default_payment_method_codes()
        return const.DEFAULT_PAYMENT_METHOD_CODES

    # === ACTION METHODS === #

    def action_start_onboarding(self, menu_id=None):
        """Override of `payment` to redirect to the PayU OAuth URL.

        Note: `self.ensure_one()`

        :param int menu_id: The menu from which the onboarding is started, as an `ir.ui.menu` id.
        :return: An URL action to redirect to the PayU OAuth URL.
        :rtype: dict
        :raise RedirectWarning: If the company's currency is not supported.
        """
        self.ensure_one()

        if self.code != "payu":
            return super().action_start_onboarding(menu_id=menu_id)

        params = {
            "return_url": urljoin(self.get_base_url(), const.OAUTH_RETURN_ROUTE),
            "provider_id": self.id,
            "csrf_token": request.csrf_token(),
        }
        merchant_email = self.company_id.email or self.company_id.partner_id.email
        if merchant_email:
            params["merchant_email"] = merchant_email

        authorization_url = f"{const.OAUTH_URL}/authorize?{urlencode(params)}"
        return {"type": "ir.actions.act_url", "url": authorization_url, "target": "self"}

    def _get_reset_values(self):
        """Override of `payment` to supply the provider-specific credential values to reset."""
        if self.code != "payu":
            return super()._get_reset_values()

        return {"payu_key_id": None, "payu_merchant_salt": None}

    # === BUSINESS METHODS === #

    def _build_request_url(self, endpoint, *, is_proxy_request=False, **kwargs):
        """Override of `payment` to build the request URL."""
        if self.code != "payu":
            return super()._build_request_url(endpoint, is_proxy_request=is_proxy_request, **kwargs)

        if is_proxy_request:
            return urljoin(const.OAUTH_URL, endpoint)

        if self.state == "enabled":
            base_url = "https://secure.payu.in"
        else:  # test
            base_url = "https://test.payu.in"
        return urljoin(base_url, endpoint)

    def _parse_response_content(self, response, *, is_proxy_request=False, **kwargs):
        """Override of `payment` to parse the response content."""
        if self.code != "payu" or not is_proxy_request:
            return super()._parse_response_content(
                response, is_proxy_request=is_proxy_request, **kwargs
            )
        return self._parse_proxy_response(response)

    def _payu_generate_signature(self, payment_data, from_webhook=False):
        """Generate the signature for the provided payment data.

        :param dict payment_data: The payment data.
        :param str signature_type: The type of signature to generate.
        :return: The generated signature.
        :rtype: str
        """
        signature_data = {**payment_data, "salt": self.payu_merchant_salt}
        signature_keys = const.WEBHOOK_HASH_KEYS if from_webhook else const.PAYMENT_HASH_KEYS
        signature_string = "|".join(str(signature_data.get(field, "")) for field in signature_keys)
        return hashlib.sha512(signature_string.encode()).hexdigest().lower()
