<<<<<<< 40531f22d3221d6477004b76686e8b3457b84850
from . import demo
from . import models
from . import wizard


def _l10n_sa_edi_post_init(env):
    for company in env['res.company'].search([('chart_template', '=', 'sa'), ('parent_id', '=', False)]):
        Template = env['account.chart.template'].with_company(company)
        tax_data = Template._get_sa_edi_account_tax()

        tax_data = {
            xmlid: values
            for xmlid, values in tax_data.items()
            if Template.ref(xmlid, raise_if_not_found=False)
        }
        # Update existing taxes only
        if tax_data:
            Template._load_data({
                'account.tax': tax_data,
            })
||||||| f869781d1a2769092d9b96dee105ef8155690db1
# -*- coding: utf-8 -*-
from . import models, wizard


def _l10n_sa_edi_post_init(env):
    for company in env['res.company'].search([('chart_template', '=', 'sa'), ('parent_id', '=', False)]):
        Template = env['account.chart.template'].with_company(company)
        tax_data = Template._get_sa_edi_account_tax()

        tax_data = {
            xmlid: values
            for xmlid, values in tax_data.items()
            if Template.ref(xmlid, raise_if_not_found=False)
        }
        # Update existing taxes only
        if tax_data:
            Template._load_data({
                'account.tax': tax_data,
            })
=======
# -*- coding: utf-8 -*-
from . import models, wizard
>>>>>>> fabaff26f3e3cb6ba31ff756d0f539b61366f887
