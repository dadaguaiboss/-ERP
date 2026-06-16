import { MessagingMenuEmpty } from "@mail/core/public_web/messaging_menu/messaging_menu_empty";

import { props, types as t, untrack, useEffect } from "@odoo/owl";

import { useService } from "@web/core/utils/hooks";

export class MessagingMenuEmptyChannel extends MessagingMenuEmpty {
    static template = "mail.MessagingMenuEmptyChannel";
    props = props({
        tab: t.any(),
        title: t.string(),
        "subtitle?": t.string(),
    });

    setup() {
        super.setup(...arguments);
        this.store = useService("mail.store");
        this.ui = useService("ui");
        useEffect(() => {
            untrack(() => this.store.fetchMostPopularChannelsFetcher.fetch());
        });
    }

    onClickFollow(channel) {
        const params = { channel_id: channel.id };
        if (this.store.self_user) {
            params.user_ids = [this.store.self_user.id];
        } else {
            params.guest_ids = [this.store.self_guest.id];
        }
        this.store.fetchStoreData("/discuss/channel/add_members", params);
    }
}
