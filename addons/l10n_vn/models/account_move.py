# Part of Odoo. See LICENSE file for full copyright and licensing details.
from odoo import api, fields, models


class AccountMove(models.Model):
    _inherit = 'account.move'

    l10n_vn_invoice_number = fields.Char(
        string='E-invoice Number',
        help='Invoice Number as appearing on SInvoice.',
        copy=False,
    )
    l10n_vn_invoice_symbol = fields.Many2one(
        string='SInvoice Symbol',
        comodel_name='l10n_vn.sinvoice.symbol',
        compute='_compute_l10n_vn_invoice_symbol',
        domain=[('usage', '=', 'invoice')],
        readonly=False,
        store=True,
        copy=False,
    )
    l10n_vn_invoice_template_code = fields.Char(
        related='l10n_vn_invoice_symbol.invoice_template_code',
        string='Invoice Template Code',
    )
    l10n_vn_bill_symbol_id = fields.Many2one(
        string='Vendor Bill Symbol',
        comodel_name='l10n_vn.sinvoice.symbol',
        domain=[('usage', '=', 'vendor_bill')],
        copy=False,
    )
    l10n_vn_bill_template_code = fields.Char(
        related='l10n_vn_bill_symbol_id.invoice_template_code',
        string='Vendor Bill Template Code',
    )

    @api.depends('company_id', 'journal_id', 'move_type')
    def _compute_l10n_vn_invoice_symbol(self):
        """ Use the property l10n_vn_symbol to set a default invoice symbol. """
        for move in self:
            if move.country_code == 'VN' and move.move_type in ('out_invoice', 'out_refund'):
                # Use journal's default symbol, fallback to company symbol if not set
                move.l10n_vn_invoice_symbol = move.journal_id.l10n_vn_default_symbol_id or move.company_id.l10n_vn_symbol_id
            else:
                move.l10n_vn_invoice_symbol = False
