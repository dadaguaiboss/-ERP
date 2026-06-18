import { Thread } from "@mail/core/common/thread_model";

import { patch } from "@web/core/utils/patch";

const REVIEW_INITIAL_LIMIT = 3;
const REVIEW_LOAD_MORE_LIMIT = 10;

patch(Thread.prototype, {
    setup() {
        super.setup();
        this.selectedRating = false;
        this.ratingChatter = false;
        this.reviewChatter = false;
    },

    getFetchLimit() {
        if (this.reviewChatter) {
            const base = this._reviewLoadMore ? REVIEW_LOAD_MORE_LIMIT : REVIEW_INITIAL_LIMIT;
            return this._reviewDetectMore ? base + 1 : base;
        }
        return super.getFetchLimit();
    },

    getFetchParams() {
        const params = super.getFetchParams(...arguments);
        if (this.ratingChatter) {
            params["rating_include"] = true;
            if (this.selectedRating) {
                params["rating_value"] = this.selectedRating;
            }
        }
        return params;
    },

    async fetchNewMessages(options = {}) {
        if (!this.reviewChatter) {
            return super.fetchNewMessages(...arguments);
        }
        const isInitialLoad = !this.isLoaded;
        this._reviewDetectMore = isInitialLoad;
        try {
            await super.fetchNewMessages(options);
        } finally {
            this._reviewDetectMore = false;
        }
        if (isInitialLoad && this.messages.length > REVIEW_INITIAL_LIMIT) {
            this.loadOlder = true;
            this.messages = this.messages.slice(-REVIEW_INITIAL_LIMIT);
        }
    },

    async fetchMoreMessages() {
        if (this.reviewChatter) {
            return;
        }
        return super.fetchMoreMessages(...arguments);
    },

    async loadAround() {
        await super.loadAround(...arguments);
        if (this.reviewChatter) {
            this.loadNewer = false;
        }
    },

    async _loadOlderReviews() {
        const before = this.messages.find((m) => Number.isInteger(m.id))?.id;
        this._reviewLoadMore = true;
        this._reviewDetectMore = true;
        let fetched;
        try {
            fetched = await this.fetchMessages({ fetchParams: { before } });
        } finally {
            this._reviewLoadMore = false;
            this._reviewDetectMore = false;
        }
        const hasMore = fetched.length > REVIEW_LOAD_MORE_LIMIT;
        this.loadOlder = hasMore;
        this.messages = [...(hasMore ? fetched.slice(1) : fetched), ...this.messages];
    },
});
