# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import models


class ProductProduct(models.Model):
    _inherit = "product.product"

    def _get_click_and_collect_free_quantity(self, warehouse_id=None, **_kwargs):
        return self.sudo().with_context(warehouse_id=warehouse_id).free_qty
