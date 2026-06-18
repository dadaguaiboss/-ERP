# Part of Odoo. See LICENSE file for full copyright and licensing details.
from datetime import timedelta
from odoo import models, fields, api


class AccountMove(models.Model):
    _inherit = 'account.move'

    taxable_supply_date = fields.Date(compute='_compute_taxable_supply_date', store=True, readonly=False, precompute=True)

    @api.depends('country_code')
    def _compute_taxable_supply_date(self):
        if hasattr(super(), '_compute_taxable_supply_date'):
            super()._compute_taxable_supply_date()

        for move in self.filtered(lambda m: m.country_code == 'SK' and not m.taxable_supply_date):
            move.taxable_supply_date = fields.Date.context_today(move)

    @api.depends('taxable_supply_date')
    def _compute_date(self):
        super()._compute_date()
        for move in self.filtered(lambda move: move.country_code == 'SK' and move.taxable_supply_date and move.state == 'draft'):
            move.date = move.taxable_supply_date

    @api.depends('taxable_supply_date')
    def _compute_invoice_currency_rate(self):
        # In the Slovakia, the currency rate should be based on the taxable supply date.
        super()._compute_invoice_currency_rate()

    def _get_invoice_currency_rate_date(self):
        self.ensure_one()
        if self.country_code == 'SK' and self.taxable_supply_date:
            return self.taxable_supply_date - timedelta(days=1)
        return super()._get_invoice_currency_rate_date()
