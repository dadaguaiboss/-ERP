# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.exceptions import UserError
from odoo.fields import Command
from odoo.tests import tagged
from .common import TestSaleStockCommon


@tagged('post_install', '-at_install')
class TestSaleStockOrderUnlink(TestSaleStockCommon):
    """Test that sales orders with downstream pickings cannot be deleted."""

    def test_unlink_cancelled_so_with_picking(self):
        """Test that a cancelled SO with **non-cancelled** pickings cannot be deleted."""
        # Create a deliverable product with enough stock
        product = self.product_delivery
        self._inv_adj_two_units(product)

        # Create and confirm a SO
        sale_order = self._so_deliver(product, picking=True)
        self.assertTrue(sale_order.picking_ids, "Picking should be linked to SO")

        # Verify picking is not cancelled
        self.assertTrue(
            any(p.state != 'cancel' for p in sale_order.picking_ids),
            "Picking should be in non-cancelled state"
        )

        # Cancel the SO
        sale_order.action_cancel()

        # Verify the SO cannot be deleted (should raise UserError)
        with self.assertRaises(UserError):
            sale_order.unlink()

        # Verify the picking still exists and is linked
        self.assertTrue(sale_order.picking_ids.exists(),
            "Picking should still exist after attempted SO deletion")

    def test_unlink_cancelled_so_with_cancelled_picking(self):
        """Test that a cancelled SO with **cancelled** pickings CAN be deleted.

        This is the key fix: when the picking is cancelled, it should no longer
        block deletion of the SO, since the stock record is also cancelled
        and no longer needs to be traced back to the SO.
        """
        # Create a deliverable product with enough stock
        product = self.product_delivery
        self._inv_adj_two_units(product)

        # Create and confirm a SO
        sale_order = self._so_deliver(product, picking=True)
        self.assertTrue(sale_order.picking_ids, "Picking should be linked to SO")

        # Cancel the picking
        for picking in sale_order.picking_ids:
            picking.action_cancel()

        # Verify the picking is now cancelled
        self.assertTrue(
            all(p.state == 'cancel' for p in sale_order.picking_ids),
            "Picking should be cancelled"
        )

        # Cancel the SO
        sale_order.action_cancel()

        # Verify the SO CAN be deleted (cancelled pickings don't block)
        sale_order.unlink()

        # Verify the SO no longer exists
        self.assertFalse(
            self.env['sale.order'].browse(sale_order.id).exists(),
            "SO should have been deleted after cancelling picking"
        )

    def test_unlink_cancelled_so_without_downstream(self):
        """Test that a cancelled SO without downstream records CAN be deleted."""
        # Create a draft SO
        sale_order = self._create_so()

        # Cancel the SO
        sale_order.action_cancel()

        # Verify the SO can be deleted (should NOT raise)
        sale_order.unlink()

        # Verify the SO no longer exists
        self.assertFalse(
            self.env['sale.order'].browse(sale_order.id).exists(),
            "SO should have been deleted"
        )
