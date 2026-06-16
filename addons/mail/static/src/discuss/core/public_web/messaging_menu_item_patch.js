import { MessagingMenuItem } from "@mail/core/public_web/messaging_menu/messaging_menu_item";

import { patch } from "@web/core/utils/patch";

patch(MessagingMenuItem.prototype, {
    markAsRead() {
        super.markAsRead(...arguments);
        if (this.channel) {
            this.thread.markAsRead();
        }
    },
    get swipeLeft() {
        if (this.hasTouch() && this.channel?.canHide) {
            return {
                action: () => this.channel.unpinChannel(),
                icon: "fa-times-circle",
                bgColor: "bg-danger",
            };
        }
        return super.swipeLeft;
    },
});
