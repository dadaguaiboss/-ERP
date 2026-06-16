# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.fields import Domain
from odoo.http import request

from odoo.addons.mail.controllers.webclient import WebclientController
from odoo.addons.mail.tools.discuss import Store
from odoo.addons.mail.tools.store_handler import store_handler


class MessagingMenuController(WebclientController):
    @store_handler("/mail/messaging_menu/initialize_counters")
    def store_messaging_menu_initialize_counters(
        self,
        store: Store,
        channel_domain_by_tab_id=None,
        message_domain_by_tab_id=None,
    ):
        if channel_domain_by_tab_id:
            members = request.env["discuss.channel.member"].search_fetch(
                [
                    ("is_self", "=", True),
                    ("is_pinned", "=", True),
                    ("channel_id.active", "=", True),
                    ("mute_until_dt", "=", False),
                ],
            )
            members_with_unread = members.filtered(
                lambda m: m.message_unread_counter or m.channel_id.message_needaction_counter,
            )
            needaction_channels = request.env["discuss.channel"].search(
                [("message_needaction", "=", True), ("active", "=", True)],
            )
            unread_channels = members_with_unread.channel_id | needaction_channels
            for tab_id, domain in channel_domain_by_tab_id.items():
                store.add_model_values(
                    "MessagingMenuTab",
                    {"init_unread_ids": unread_channels.filtered_domain(domain).ids},
                    id_data={"id": tab_id},
                )
        if message_domain_by_tab_id:
            # Use _search to convert each tab domain into an `id in <subquery>` domain.
            # Directly ORing tab domains (needaction=True|needaction=False) would be
            # collapsed into a tautology by the ORM, bypassing the custom _search on
            # `needaction` and returning every message.
            combined_domain = Domain.FALSE
            for domain in message_domain_by_tab_id.values():
                combined_domain |= Domain(
                    [("id", "in", request.env["mail.message"]._search(domain))],
                )
            all_messages = request.env["mail.message"].search_fetch(combined_domain)
            for tab_id, domain in message_domain_by_tab_id.items():
                store.add_model_values(
                    "MessagingMenuTab",
                    {"init_unread_ids": all_messages.filtered_domain(domain).ids},
                    id_data={"id": tab_id},
                )

    @store_handler("/mail/messaging_menu/load_more", audience="everyone")
    def store_messaging_menu_load_more(
        self, store: Store, display_mode, domain, limit=30, search_term=None
    ):
        full_domain = Domain(domain)
        if display_mode == "channel":
            if search_term:
                full_domain &= Domain("name", "ilike", search_term)
            favorite_domain = full_domain & Domain("self_member_id.is_favorite", "=", True)
            channels = request.env["discuss.channel"].search(
                favorite_domain,
                limit=limit,
                order="last_interest_dt desc, id desc",
            )
            remaining = limit - len(channels)
            if remaining > 0:
                channels |= request.env["discuss.channel"].search(
                    full_domain & Domain("id", "not in", channels.ids),
                    limit=remaining,
                    order="last_interest_dt desc, id desc",
                )
            request.update_context(
                channels=request.env.context["channels"] | channels,
                add_channels_last_message=True,
                add_channels_last_needaction=True,
            )
            store.resolve_data_request(lambda res: res.attr("channel_ids", channels.ids))
        elif display_mode == "message":
            request.update_context(add_inbox_fields=True)
            self._resolve_messages(
                store,
                domain=full_domain,
                fetch_params={"limit": limit, "search_term": search_term or None},
            )
