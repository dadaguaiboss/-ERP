import { Message } from "@mail/core/common/message_model";

import { patch } from "@web/core/utils/patch";

const REVIEW_INITIAL_LIMIT = 3;

patch(Message.prototype, {
    get bubbleColor() {
        if (this.thread?.ratingChatter) {
            return undefined;
        }
        return super.bubbleColor;
    },

    async remove() {
        if (!this.thread || !this.thread.reviewChatter || !this.rating_value) {
            return super.remove(...arguments);
        }
        const thread = this.thread;
        const data = await super.remove(...arguments);
        thread._reviewDetectMore = true;
        let fetched;
        try {
            fetched = await thread.fetchMessages();
        } finally {
            thread._reviewDetectMore = false;
        }
        const hasMore = fetched.length > REVIEW_INITIAL_LIMIT;
        thread.loadOlder = hasMore;
        thread.messages = hasMore ? fetched.slice(-REVIEW_INITIAL_LIMIT) : fetched;
        thread.rating_stats = fetched.at(-1)?.rating_stats ?? null;
        return data;
    },
});
