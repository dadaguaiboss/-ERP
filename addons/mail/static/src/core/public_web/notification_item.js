import { useRef, useSubEnv } from "@web/owl2/utils";
import { DiscussAvatar } from "@mail/core/common/discuss_avatar";
import { isToday } from "@mail/utils/common/dates";
import { useHover } from "@mail/utils/common/hooks";
import { MessageSeenIndicator } from "@mail/discuss/core/common/message_seen_indicator";

import { Component, props, types } from "@odoo/owl";

import { ActionSwiper } from "@web/core/action_swiper/action_swiper";
import { useService } from "@web/core/utils/hooks";

const { DateTime } = luxon;

export class NotificationItem extends Component {
    static components = { ActionSwiper, DiscussAvatar, MessageSeenIndicator };
    static template = "mail.NotificationItem";

    setup() {
        super.setup();
        this.isToday = isToday;
        this.DateTime = DateTime;
        this.ui = useService("ui");
        this.store = useService("mail.store");
        this.props = props(
            {
                "counter?": types.number(),
                "datetime?": types.instanceOf(DateTime),
                "first?": types.boolean(),
                "hasMarkAsReadButton?": types.boolean(),
                "iconSrc?": types.string(),
                "important?": types.or([types.boolean(), types.number()]),
                "isActive?": types.boolean(),
                "muted?": types.number(),
                "nameMaxLine?": types.number(),
                onClick: types.function([types.boolean()]),
                "onSwipeLeft?": types.object({
                    "action?": types.function([]),
                    "bgColor?": types.string(),
                    "icon?": types.string(),
                    "slot?": types.any(),
                }),
                "onSwipeRight?": types.object({
                    "action?": types.function([]),
                    "bgColor?": types.string(),
                    "icon?": types.string(),
                    "slot?": types.any(),
                }),
                "persona?": types.or([
                    types.instanceOf(this.store["res.partner"].Class),
                    types.instanceOf(this.store["mail.guest"].Class),
                ]),
                "slots?": types.object(["icon?", "name?", "sideContent?", "body-icon?", "body?"]),
                "textMaxLine?": types.number(),
                "thread?": types.instanceOf(this.store["mail.thread"].Class),
            },
            { counter: 0, muted: 0 }
        );
        this.markAsReadRef = useRef("markAsRead");
        this.rootHover = useHover("root");
        useSubEnv({ inNotificationItem: true });
    }

    get dateText() {
        if (isToday(this.props.datetime)) {
            return this.props.datetime?.toLocaleString(DateTime.TIME_SIMPLE);
        }
        if (this.props.datetime?.year === DateTime.now().year) {
            return this.props.datetime?.toLocaleString({ month: "short", day: "numeric" });
        }
        return this.props.datetime?.toLocaleString(DateTime.DATE_MED);
    }

    onClick(ev) {
        this.props.onClick(this.markAsReadRef.el?.contains(ev.target));
    }

    get message() {
        return this.props.thread?.newestPersistentOfAllMessage;
    }
}
