# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.addons.mail.controllers.webclient import WebclientController
from odoo.addons.mail.tools.discuss import Store
from odoo.addons.mail.tools.store_handler import store_handler


class MessagingMenuController(WebclientController):
    @store_handler("/mail/messaging_menu/get_most_popular_channels", audience="everyone")
    def store_messaging_menu_get_most_popular_channels(self, store: Store):
        results = self.env["discuss.channel.member"]._read_group(
            domain=[("channel_id.channel_type", "=", "channel")],
            groupby=["channel_id"],
            aggregates=[],
            order="__count DESC",
            limit=3,
        )
        channels = self.env["discuss.channel"]
        for row in results:
            channels |= row[0]
        store.add_global_values(
            lambda res: res.many("most_popular_channels", "_store_channel_fields", value=channels),
        )
