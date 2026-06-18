import { Thread as ThreadComponent } from "@mail/core/common/thread";

import { patch } from "@web/core/utils/patch";

patch(ThreadComponent.prototype, {
    get showLoadMore() {
        return !this.env.reviewChatter;
    },

    get loadMoreClass() {
        if (this.env.reviewChatter) {
            return { "btn-light": true };
        }
        return super.loadMoreClass;
    },

    onClickLoadOlder() {
        if (this.env.reviewChatter) {
            return this.props.thread._loadOlderReviews();
        }
        return super.onClickLoadOlder(...arguments);
    },
});
