# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.exceptions import UserError
from odoo.tests import tagged
from odoo.addons.sale.tests.common import TestSaleCommon


@tagged('post_install', '-at_install')
class TestSaleOrderUnlink(TestSaleCommon):
    """Test that sales orders with downstream records cannot be deleted."""

    def _create_invoice_context(self, sale_order):
        """Return the context needed to create an invoice from a sale order."""
        return {
            'active_model': 'sale.order',
            'active_ids': [sale_order.id],
            'active_id': sale_order.id,
            'default_journal_id': self.company_data['default_journal_sale'].id,
        }

    def test_unlink_cancelled_so_with_invoice(self):
        """Test that a cancelled SO with **non-cancelled** invoices cannot be deleted."""
        # Create and confirm a SO
        sale_order = self._create_so()
        sale_order.action_confirm()

        # Create an invoice from the SO
        invoice_ctx = self._create_invoice_context(sale_order)
        sale_order.with_context(**invoice_ctx).action_confirm()

        # Verify invoice was created
        self.assertTrue(sale_order.invoice_ids, "Invoice should be linked to SO")

        # Cancel the SO
        sale_order.action_cancel()

        # Verify the SO cannot be deleted (should raise UserError)
        with self.assertRaises(UserError):
            sale_order.unlink()

        # Verify the invoice still exists and is linked
        self.assertTrue(sale_order.invoice_ids.exists(),
            "Invoice should still exist after attempted SO deletion")

    def test_unlink_cancelled_so_with_cancelled_invoice(self):
        """Test that a cancelled SO with **cancelled** invoices CAN be deleted.

        This is the key fix: when the invoice is cancelled, it should no longer
        block deletion of the SO, since the accounting record is also cancelled
        and no longer needs to be traced back to the SO.
        """
        # Create and confirm a SO
        sale_order = self._create_so()
        sale_order.action_confirm()

        # Create an invoice from the SO
        invoice_ctx = self._create_invoice_context(sale_order)
        sale_order.with_context(**invoice_ctx).action_confirm()

        # Verify invoice was created and is posted
        self.assertTrue(sale_order.invoice_ids, "Invoice should be linked to SO")
        self.assertTrue(
            any(inv.state != 'cancel' for inv in sale_order.invoice_ids),
            "Invoice should be in non-cancelled state"
        )

        # Cancel the invoice
        for invoice in sale_order.invoice_ids:
            invoice.action_cancel()

        # Verify the invoice is now cancelled
        self.assertTrue(
            all(inv.state == 'cancel' for inv in sale_order.invoice_ids),
            "Invoice should be cancelled"
        )

        # Cancel the SO
        sale_order.action_cancel()

        # Verify the SO CAN be deleted (cancelled invoices don't block)
        sale_order.unlink()

        # Verify the SO no longer exists
        self.assertFalse(
            self.env['sale.order'].browse(sale_order.id).exists(),
            "SO should have been deleted after cancelling invoice"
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

    def test_unlink_confirmed_so_with_invoice(self):
        """Test that a confirmed SO with invoices cannot be deleted."""
        # Create and confirm a SO
        sale_order = self._create_so()
        sale_order.action_confirm()

        # Create an invoice from the SO
        invoice_ctx = self._create_invoice_context(sale_order)
        sale_order.with_context(**invoice_ctx).action_confirm()

        # Verify the SO cannot be deleted (should raise UserError for state)
        with self.assertRaises(UserError):
            sale_order.unlink()

    def test_unlink_draft_so_without_downstream(self):
        """Test that a draft SO without downstream records CAN be deleted."""
        # Create a draft SO
        sale_order = self._create_so()

        # Verify the SO can be deleted
        sale_order.unlink()

        # Verify the SO no longer exists
        self.assertFalse(
            self.env['sale.order'].browse(sale_order.id).exists(),
            "SO should have been deleted"
        )
