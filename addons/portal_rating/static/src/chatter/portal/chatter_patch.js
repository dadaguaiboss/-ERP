import { browser } from "@web/core/browser/browser";
import { Chatter } from "@mail/chatter/web_portal_project/chatter";
import { patch } from "@web/core/utils/patch";

const REVIEW_INITIAL_LIMIT = 3;

const chatterPatch = {
    setup() {
        super.setup(...arguments);
        this.state.showReviewComposer = false;
    },

    async _reloadReviews(thread) {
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
    },

    async onReviewPostCallback() {
        this.state.showReviewComposer = false;
        const { thread } = this.state;
        Object.assign(thread, { loadOlder: false, selectedRating: false });
        await this._reloadReviews(thread);
    },

    async onClickStarDomain(star) {
        const { thread } = this.state;
        Object.assign(thread, { loadOlder: false, selectedRating: star });
        await this._reloadReviews(thread);
    },

    async onClickStarDomainReset() {
        const { thread } = this.state;
        Object.assign(thread, { loadOlder: false, selectedRating: false });
        await this._reloadReviews(thread);
    },

    get ratingStats() {
        return this.state.thread?.messages.at(-1)?.rating_stats || this.state.thread?.rating_stats;
    },

    get loginRedirectUrl() {
        return `/web/login?redirect=${encodeURIComponent(browser.location.pathname)}#discussion`;
    },
};

patch(Chatter.prototype, chatterPatch);
