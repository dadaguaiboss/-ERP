import { Message } from "@mail/core/common/message_model";
import { fields } from "@mail/model/misc";

import { patch } from "@web/core/utils/patch";

/** @type {import("models").Message} */
const messagePatch = {
    setup() {
        super.setup(...arguments);
        this.messagingMenuTabsAsMessage = fields.Many("MessagingMenuTab", {
            inverse: "messages",
            /** @this {import("models").Message} */
            compute() {
                return this.store.messagingMenu.tabs.filter((tab) => tab.matchesMessage(this));
            },
            eager: true,
        });
    },
};
patch(Message.prototype, messagePatch);
