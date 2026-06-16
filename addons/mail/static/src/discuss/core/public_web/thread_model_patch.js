import { Thread } from "@mail/core/common/thread_model";

import { patch } from "@web/core/utils/patch";

/** @type {import("models").Thread} */
const threadPatch = {
    /** @override */
    _computeMessagingMenuTabsWithCounter() {
        const channel = this.channel;
        if (
            channel?.self_member_id?.is_pinned &&
            !channel.self_member_id.mute_until_dt &&
            (channel.self_member_id.message_unread_counter || channel.message_needaction_counter)
        ) {
            return [...this.messagingMenuTabs];
        }
    },
    get isEmpty() {
        return !this.channel?.from_message_id && super.isEmpty;
    },
    setAsDiscussThread() {
        if (this.channel && !this.channel?.self_member_id?.is_pinned) {
            this.channel.isLocallyPinned = true;
        }
        super.setAsDiscussThread(...arguments);
    },
};
patch(Thread.prototype, threadPatch);
