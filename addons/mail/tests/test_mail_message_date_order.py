# Part of Odoo. See LICENSE file for full copyright and licensing details.

from datetime import datetime, timedelta

from odoo import fields
from odoo.tests import tagged, common


@tagged('post_install', '-at_install')
class TestMailMessageDateOrder(common.TransactionCase):
    """Test that mail.message respects the date field for ordering in chatter."""

    def test_message_order_by_date(self):
        """Test that messages are ordered by date, not by ID."""
        # Create a partner for the test
        partner = self.env['res.partner'].create({
            'name': 'Test Partner',
        })

        # Create three messages at different times
        # Message 1: oldest (created first)
        msg1 = partner.message_post(
            body='Message 1 (oldest)',
            date=fields.Datetime.now() - timedelta(days=3),
        )

        # Message 2: middle (created second)
        msg2 = partner.message_post(
            body='Message 2 (middle)',
            date=fields.Datetime.now() - timedelta(days=2),
        )

        # Message 3: newest (created third)
        msg3 = partner.message_post(
            body='Message 3 (newest)',
            date=fields.Datetime.now() - timedelta(days=1),
        )

        # Verify messages are ordered by date DESC (newest first)
        messages = partner.message_ids
        self.assertEqual(messages[0].id, msg3.id, "Newest message should be first")
        self.assertEqual(messages[1].id, msg2.id, "Middle message should be second")
        self.assertEqual(messages[2].id, msg1.id, "Oldest message should be last")

    def test_update_message_date_changes_order(self):
        """Test that updating a message's date changes its position in the chatter."""
        # Create a partner
        partner = self.env['res.partner'].create({
            'name': 'Test Partner Date Order',
        })

        # Create two messages
        msg1 = partner.message_post(
            body='Message 1',
            date=fields.Datetime.now() - timedelta(days=2),
        )
        msg2 = partner.message_post(
            body='Message 2',
            date=fields.Datetime.now() - timedelta(days=1),
        )

        # Verify initial order: msg2 (newer) should be first
        messages = partner.message_ids
        self.assertEqual(messages[0].id, msg2.id, "msg2 should be first initially")

        # Update msg1's date to be newer than msg2
        msg1.date = fields.Datetime.now() + timedelta(days=1)

        # Verify order changed: msg1 (now newest) should be first
        messages = partner.message_ids
        self.assertEqual(messages[0].id, msg1.id, "msg1 should be first after date update")
        self.assertEqual(messages[1].id, msg2.id, "msg2 should be second after date update")

    def test_message_order_fallback_to_id(self):
        """Test that messages with the same date are ordered by ID."""
        # Create a partner
        partner = self.env['res.partner'].create({
            'name': 'Test Partner Same Date',
        })

        # Create two messages at the same time (same date)
        msg1 = partner.message_post(body='Message 1')
        msg2 = partner.message_post(body='Message 2')

        # Verify messages are ordered by ID DESC (newer ID first)
        messages = partner.message_ids
        self.assertEqual(messages[0].id, msg2.id, "Newer ID should be first when dates are equal")
        self.assertEqual(messages[1].id, msg1.id, "Older ID should be second when dates are equal")

    def test_message_fetch_respects_date(self):
        """Test that _message_fetch returns messages ordered by date."""
        # Create a partner
        partner = self.env['res.partner'].create({
            'name': 'Test Partner Fetch',
        })

        # Create three messages at different times
        msg1 = partner.message_post(
            body='Message 1',
            date=fields.Datetime.now() - timedelta(days=3),
        )
        msg2 = partner.message_post(
            body='Message 2',
            date=fields.Datetime.now() - timedelta(days=2),
        )
        msg3 = partner.message_post(
            body='Message 3',
            date=fields.Datetime.now() - timedelta(days=1),
        )

        # Call _message_fetch
        result = self.env['mail.message']._message_fetch(
            domain=[('res_id', '=', partner.id), ('model', '=', 'res.partner')],
            limit=10,
        )

        messages = result['messages']
        self.assertEqual(len(messages), 3, "Should have 3 messages")
        self.assertEqual(messages[0].id, msg3.id, "Newest message should be first")
        self.assertEqual(messages[1].id, msg2.id, "Middle message should be second")
        self.assertEqual(messages[2].id, msg1.id, "Oldest message should be last")
