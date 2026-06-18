# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.fields import Domain
from odoo.http import request

from odoo.addons.mail.controllers.webclient import WebclientController
from odoo.addons.mail.tools.discuss import Store
from odoo.addons.mail.tools.store_handler import store_handler


class MessagingMenuController(WebclientController):
    @store_handler("/mail/messaging_menu/initialize_counters", audience="everyone")
    def store_messaging_menu_initialize_counters(self, store: Store, domain_by_tab_id_by_display_mode):
        if message_domain_by_tab_id := domain_by_tab_id_by_display_mode.get("message"):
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
        if display_mode != "message":
            return
        request.update_context(add_inbox_fields=True)
        self._resolve_messages(
            store,
            domain=Domain(domain),
            fetch_params={"limit": limit, "search_term": search_term or None},
        )
