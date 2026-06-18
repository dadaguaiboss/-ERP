# Part of Odoo. See LICENSE file for full copyright and licensing details.
from odoo import api, SUPERUSER_ID


def migrate(cr, version):
    env = api.Environment(cr, SUPERUSER_ID, {})
    account_flags = {
        'l10n_tw_account_1151': False,
        'l10n_tw_account_1156': False,
        'l10n_tw_account_1157': False,
        'l10n_tw_account_1171': True,
        'l10n_tw_account_2211': True,
    }

    for suffix, non_trade in account_flags.items():
        for model_data in env['ir.model.data'].search([
            ('module', '=', 'account'),
            ('model', '=', 'account.account'),
            ('name', 'like', f'%_{suffix}'),
        ]):
            account = env['account.account'].browse(model_data.res_id).exists()
            if account:
                account.non_trade = non_trade
