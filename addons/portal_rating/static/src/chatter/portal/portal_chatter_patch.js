import { PortalChatter } from "@portal/chatter/portal/portal_chatter";
import { useSubEnv } from "@web/owl2/utils";

import { patch } from "@web/core/utils/patch";

patch(PortalChatter, {
    props: {
        ...PortalChatter.props,
        ratingChatter: { type: Boolean, optional: true },
        reviewChatter: { type: Boolean, optional: true },
    },
});

patch(PortalChatter.prototype, {
    setup() {
        super.setup(...arguments);
        // Scope rating/review flags to the portal chatter env subtree so they
        // don't affect livechat or other mail components on the same page.
        useSubEnv({
            ratingChatter: this.props.ratingChatter ?? false,
            reviewChatter: this.props.reviewChatter ?? false,
        });
    },
});
