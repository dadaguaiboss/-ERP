# Part of Odoo. See LICENSE file for full copyright and licensing details.

import logging
import pprint

from werkzeug.exceptions import Forbidden

from odoo import _
from odoo.exceptions import ValidationError
from odoo.http import Controller, request, route

from odoo.addons.payment_payu import const

_logger = logging.getLogger(__name__)


class PayUOnboardingController(Controller):
    @route(const.OAUTH_RETURN_ROUTE, type="http", auth="user", methods=["GET"], website=True)
    def payu_return_from_authorization(self, **data):
        """Exchange PayU's authorization code for merchant credentials.

        :param dict data: The authorization code and merchant ID received from PayU, in addition
                          to the Odoo provider id and CSRF token sent back by the proxy.
        :raise Forbidden: If the received CSRF token cannot be verified.
        :raise ValidationError: If the provider id does not match any PayU provider.
        :return: Redirect to the payment provider form.
        """
        _logger.info("Returning from PayU authorization with data:\n%s", pprint.pformat(data))

        provider_id = int(data["provider_id"])
        authorization_code = data.get("authorization_code")
        merchant_id = data.get("merchant_id")
        csrf_token = data["csrf_token"]
        provider_sudo = request.env["payment.provider"].sudo().browse(provider_id).exists()
        if not provider_sudo or provider_sudo.code != "payu":
            raise ValidationError(_("Could not find PayU provider with id %s", provider_sudo))

        if not request.validate_csrf(csrf_token):
            _logger.warning("CSRF token verification failed.")
            raise Forbidden

        action = request.env.ref("payment.action_payment_provider")
        redirect_url = f"/odoo/action-{action.id}/{int(provider_sudo.id)}"
        if not authorization_code:  # The user cancelled the authorization.
            return request.redirect(redirect_url)
        if not merchant_id:
            return request.render(
                "payment_payu.authorization_error",
                {
                    "error_message": _("PayU did not return a merchant ID."),
                    "provider_url": redirect_url,
                },
            )

        proxy_payload = request.env["payment.provider"]._prepare_json_rpc_payload({
            "authorization_code": authorization_code,
            "merchant_id": merchant_id,
        })
        try:
            response_content = provider_sudo._send_api_request(
                "POST", "/get_merchant_credentials", json=proxy_payload, is_proxy_request=True
            )
        except ValidationError as error:
            return request.render(
                "payment_payu.authorization_error",
                {"error_message": str(error), "provider_url": redirect_url},
            )

        credentials = response_content.get("data", {}).get("credentials", {})
        payu_key_id = credentials.get("prod_key")
        payu_merchant_salt = credentials.get("prod_salt")
        if not payu_key_id or not payu_merchant_salt:
            return request.render(
                "payment_payu.authorization_error",
                {
                    "error_message": _("PayU did not return merchant credentials."),
                    "provider_url": redirect_url,
                },
            )

        provider_sudo.write({
            "payu_key_id": payu_key_id,
            "payu_merchant_salt": payu_merchant_salt,
            "state": "enabled",
            "is_published": True,
        })
        return request.redirect(redirect_url)
