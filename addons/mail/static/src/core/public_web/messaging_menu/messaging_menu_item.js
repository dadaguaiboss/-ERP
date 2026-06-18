import { ActionList } from "@mail/core/common/action_list";
import { useMessageActions } from "@mail/core/common/message_actions";
import { Priority } from "@mail/core/common/priority";
import { NotificationItem } from "@mail/core/public_web/notification_item";
import { useLongPress } from "@mail/utils/common/hooks";

import { Component, props, signal, types } from "@odoo/owl";

import { hasTouch, isMobileOS } from "@web/core/browser/feature_detection";
import { Dropdown } from "@web/core/dropdown/dropdown";
import { DROPDOWN_NESTING } from "@web/core/dropdown/_behaviours/dropdown_nesting";
import { useDropdownState } from "@web/core/dropdown/dropdown_hooks";
import { _t } from "@web/core/l10n/translation";
import { useChildSubEnv, useEnv } from "@web/owl2/utils";
import { useService } from "@web/core/utils/hooks";

export class MessagingMenuItem extends Component {
    static components = {
        ActionList,
        Dropdown,
        NotificationItem,
        Priority,
    };
    static template = "mail.MessagingMenuItem";

    isMobileOS = isMobileOS;
    root = signal();

    setup() {
        super.setup();
        const parentNesting = useEnv()[DROPDOWN_NESTING];
        if (parentNesting) {
            const boundary = Object.create(parentNesting);
            boundary.closeAllParents = () => {};
            useChildSubEnv({ [DROPDOWN_NESTING]: boundary });
        }
        this.store = useService("mail.store");
        this.props = props({
            "message?": types.instanceOf(this.store["mail.message"].Class),
            "thread?": types.instanceOf(this.store["mail.thread"].Class),
            activeTab: types.signal(types.instanceOf(this.store["MessagingMenuTab"].Class)),
            onClickItem: types.function([
                types.or([types.instanceOf(this.store["mail.message"].Class), types.literal(null)]),
                types.instanceOf(this.store["mail.thread"].Class),
            ]),
        });
        this.hasTouch = hasTouch;
        this.ui = useService("ui");
        this.messageDropdownState = useDropdownState();
        this.messageActions = useMessageActions({
            message: () => this.props.message,
            thread: () => this.thread,
        });
        if (isMobileOS()) {
            useLongPress(this.root, {
                action: () => {
                    if (this.props.message) {
                        this.messageDropdownState.open();
                    }
                },
            });
        }
    }

    get thread() {
        return this.props.thread ?? this.props.message?.thread;
    }

    get filteredMessageActionPartition() {
        const { quick, other, group, actionPanels } = this.messageActions.partition;
        const exclude = new Set(["reaction", "reply-to"]);
        const filter = (actions) => actions.filter((a) => !exclude.has(a.id));
        return {
            actionPanels,
            quick: filter(quick),
            other: filter(other),
            group: group.map(filter),
        };
    }

    get showActions() {
        return Boolean(this.props.message);
    }

    get swipeLeft() {
        return null;
    }

    get actionsTitle() {
        return _t("Thread Actions");
    }

    get notificationItemProps() {
        const menu = this.store.messagingMenu;
        const activeTab = this.props.activeTab();
        if (
            [menu.notificationHubTab, menu.historyTab, menu.bookmarkTab].some((tab) =>
                activeTab.eq(tab)
            )
        ) {
            const isNotificationTab = activeTab.eq(menu.notificationHubTab);
            return {
                thread: this.thread,
                message: this.props.message,
                datetime: this.props.message?.datetime,
                iconSrc: this.props.message.authorAvatarUrl,
                important: isNotificationTab,
                isActive:
                    this.env.inDiscussApp && Boolean(this.thread?.eq(this.store.discuss.thread)),
                muted: activeTab.eq(menu.bookmarkTab) ? 1 : 0,
                nameMaxLine: 1,
                textMaxLine: this.ui.isSmall ? 1 : 3,
                textTruncate: this.ui.isSmall,
                onSwipeRight: isNotificationTab
                    ? {
                          action: () => this.props.message.setDone(),
                          icon: "fa-check-circle",
                          bgColor: "bg-success",
                      }
                    : undefined,
                onClick: this.props.onClickItem,
            };
        }
        return null;
    }

    get itemPreviewText() {
        const message = this.notificationItemProps?.message ?? this.props.message;
        if (!message) {
            return _t("This is the start of your conversation");
        }
        if (!this.thread) {
            return message.isSelfAuthored ? message.previewText : message.bodyPreview;
        }
        return message.previewText;
    }
}
