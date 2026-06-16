import { NotificationItem } from "@mail/core/public_web/notification_item";

import { props, types } from "@odoo/owl";

import { patch } from "@web/core/utils/patch";

/** @type {NotificationItem} */
const notificationItemPatch = {
    setup() {
        super.setup(...arguments);
        this.ratingProps = props({
            "rating?": types.instanceOf(this.store["rating.rating"].Class),
        });
    },
};
patch(NotificationItem.prototype, notificationItemPatch);
