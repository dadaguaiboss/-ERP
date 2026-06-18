import { PortalChatterService } from "@portal/chatter/portal/portal_chatter_service";

import { patch } from "@web/core/utils/patch";

patch(PortalChatterService.prototype, {
    getProps(chatterEl) {
        const props = super.getProps(chatterEl);
        const displayRating = chatterEl.getAttribute("data-display_rating") === "True";
        if (displayRating) {
            props.ratingChatter = true;
            if (parseInt(chatterEl.getAttribute("data-allow_composer"))) {
                props.reviewChatter = true;
            }
        }
        return props;
    },

    async initialize(env) {
        const chatterEl = document.querySelector(".o_portal_chatter");
        const props = this.getProps(chatterEl);
        if (props.ratingChatter) {
            const thread = this.store["mail.thread"].insert({
                model: props.resModel,
                id: props.resId,
            });
            thread.ratingChatter = true;
            thread.reviewChatter = props.reviewChatter ?? false;
        }
        await super.initialize(env);
    },
});
