import { threadCompareRegistry } from "@mail/core/common/thread_compare";
import { MessagingMenuTab } from "@mail/core/public_web/messaging_menu/messaging_menu_tab_model";
import { fields } from "@mail/model/export";

import { patch } from "@web/core/utils/patch";

patch(MessagingMenuTab.prototype, {
    setup() {
        super.setup(...arguments);
        this.channels = fields.Many("discuss.channel", {
            inverse: "messagingMenuTabs",
            sort(c1, c2) {
                for (const fn of threadCompareRegistry.getAll()) {
                    const result = fn(c1.thread, c2.thread);
                    if (result !== undefined) {
                        return result;
                    }
                }
                if (c1.localId === c2.localId) {
                    return 0;
                }
                return c2.localId > c1.localId ? 1 : -1;
            },
        });
        this.channelsWithCounter = fields.Many("discuss.channel", {
            inverse: "messagingMenuTabsWithCounter",
        });
    },
    /** @override */
    _computeCounter() {
        if (this.displayMode !== "channel") {
            return super._computeCounter();
        }
        const unloadedUnreadCount = this.init_unread_ids.filter((id) => {
            const channel = this.store["discuss.channel"].get(id);
            return !channel || channel.fetchChannelInfoState !== "fetched";
        }).length;
        return this.channelsWithCounter.length + unloadedUnreadCount + this.extraCounter;
    },
    /** @override */
    get loadMoreTarget() {
        if (this.displayMode === "channel") {
            return { resultKey: "channel_ids", collection: this.channels };
        }
        return super.loadMoreTarget;
    },
});
