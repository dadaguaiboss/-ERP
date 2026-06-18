import { CountryFlag } from "@mail/core/common/country_flag";
import { useThreadActions } from "@mail/core/common/thread_actions";
import { MessagingMenuItem } from "@mail/core/public_web/messaging_menu/messaging_menu_item";
import { useLongPress } from "@mail/utils/common/hooks";

import { isMobileOS } from "@web/core/browser/feature_detection";
import { useDropdownState } from "@web/core/dropdown/dropdown_hooks";
import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";

Object.assign(MessagingMenuItem.components, { CountryFlag });

patch(MessagingMenuItem.prototype, {
    setup() {
        super.setup(...arguments);
        this.isDiscussSidebarChannelActions = true;
        this.channelDropdownState = useDropdownState();
        this.threadActions = useThreadActions({ thread: () => this.thread });
        if (isMobileOS()) {
            useLongPress(this.root, {
                action: () => {
                    if (this.channel) {
                        this.channelDropdownState.open();
                    }
                },
            });
        }
    },
    get channel() {
        return this.props.thread?.channel;
    },
    get actionsTitle() {
        return this.channel?.isChatChannel ? _t("Chat Actions") : super.actionsTitle;
    },
    get prependNameWithStar() {
        return this.channel?.self_member_id?.is_favorite;
    },
    get notificationItemProps() {
        if (!this.channel) {
            return super.notificationItemProps;
        }
        const displayedMessage =
            this.channel.isChatChannel ||
            (this.channel.channel_type === "channel" &&
                this.channel.needactionMessages.length === 0)
                ? this.channel.newestPersistentOfAllMessage
                : this.channel.needactionMessages.at(-1);
        const swipeRight = this.channel.isUnread
            ? {
                  action: () => this.thread.markAsRead(),
                  icon: "fa-check-circle",
                  bgColor: "bg-success",
              }
            : null;
        return {
            thread: this.thread,
            message: displayedMessage,
            counter: this.channel.importantCounter ?? this.channel.needactionCounter,
            datetime: displayedMessage?.datetime ?? this.channel.create_date,
            iconSrc: this.thread.avatarUrl,
            important: !!(this.channel.importantCounter ?? this.channel.needactionCounter),
            isActive: this.env.inDiscussApp && Boolean(this.thread?.eq(this.store.discuss.thread)),
            muted: this.channel.self_member_id?.mute_until_dt ? 2 : !this.channel.isUnread ? 1 : 0,
            nameMaxLine: 1,
            textMaxLine: this.ui.isSmall ? 1 : 2,
            textTruncate: this.ui.isSmall,
            onSwipeRight: this.hasTouch() ? swipeRight : undefined,
            onSwipeLeft: this.swipeLeft ?? undefined,
            onClick: this.props.onClickItem,
        };
    },
    get swipeLeft() {
        if (this.hasTouch() && this.channel?.canHide) {
            return {
                action: () => this.channel.unpinChannel(),
                icon: "fa-times-circle",
                bgColor: "bg-danger",
            };
        }
        return super.swipeLeft;
    },
    get showActions() {
        return super.showActions || Boolean(this.channel);
    },
});
