import { MessagingMenuEmptyChannel } from "@mail/discuss/core/public_web/messaging_menu_empty_channel";
import { MessagingMenu } from "@mail/core/public_web/messaging_menu/messaging_menu_model";
import { fields } from "@mail/model/export";

import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import { openChannelInvitationDialog } from "../common/channel_invitation";

patch(MessagingMenu.prototype, {
    setup() {
        super.setup(...arguments);
        this.chatTab = fields.One("MessagingMenuTab", {
            compute() {
                return {
                    id: "chat",
                    domain: [
                        ["channel_type", "in", ["chat", "group"]],
                        ["default_display_mode", "!=", "video_full_screen"],
                        ["self_member_id.is_pinned", "=", true],
                    ],
                    icon: "oi oi-users",
                    sequence: 15,
                    label: _t("Chats"),
                    emptyState: {
                        title: _t("No messages yet!"),
                        subtitle: _t("Chat with your coworkers on desktop or on mobile."),
                    },
                    filters: [
                        {
                            id: "unread",
                            btnText: _t("Unread"),
                            domain: [
                                ["channel_type", "in", ["chat", "group"]],
                                ["default_display_mode", "!=", "video_full_screen"],
                                ["self_member_id.is_unread", "=", true],
                            ],
                            matchesThread: (t) =>
                                t.channel?.self_member_id?.is_pinned &&
                                ["chat", "group"].includes(t.channel.channel_type) &&
                                t.channel.default_display_mode !== "video_full_screen" &&
                                Boolean(t.channel.importantCounter ?? t.channel.needactionCounter),
                        },
                    ],
                    actions: [
                        {
                            id: "new_chat",
                            icon: "fa fa-plus",
                            btnText: _t("Chat"),
                            onClick: () => openChannelInvitationDialog(this.store.env),
                        },
                    ],
                    matchesThread: (t) =>
                        t.channel?.self_member_id?.is_pinned &&
                        ["chat", "group"].includes(t.channel?.channel_type) &&
                        t.channel?.default_display_mode !== "video_full_screen",
                };
            },
            eager: true,
        });
        this.channelTab = fields.One("MessagingMenuTab", {
            compute() {
                return {
                    id: "channel",
                    domain: [
                        ["channel_type", "=", "channel"],
                        "|",
                        ["self_member_id.is_pinned", "=", true],
                        ["message_needaction", "=", true],
                    ],
                    icon: "fa fa-hashtag",
                    sequence: 30,
                    label: _t("Channels"),
                    emptyState: {
                        title: _t("Stay updated on your favourite topics"),
                        subtitle: _t("Find channels to follow below"),
                        component: MessagingMenuEmptyChannel,
                    },
                    actions: [
                        {
                            id: "browse",
                            btnText: _t("Browse"),
                            onClick: () =>
                                this.store.env.services.action.doAction(
                                    "mail.discuss_channel_action"
                                ),
                        },
                    ],
                    matchesThread: (t) =>
                        t.channel?.channel_type === "channel" &&
                        Boolean(
                            t.channel.isLocallyPinned ||
                                t.channel.self_member_id?.is_pinned ||
                                t.channel.needactionCounter
                        ),
                };
            },
            eager: true,
        });
        this.meetingTab = fields.One("MessagingMenuTab", {
            compute() {
                return {
                    id: "meeting",
                    domain: [
                        ["channel_type", "=", "group"],
                        ["default_display_mode", "=", "video_full_screen"],
                        ["self_member_id.is_pinned", "=", true],
                    ],
                    icon: "fa fa-video-camera",
                    sequence: 45,
                    label: _t("Meetings"),
                    emptyState: {
                        title: _t("No video conference planned!"),
                        subtitle: _t(
                            "Collaborate with coworkers and customers in video calls. No install needed."
                        ),
                    },
                    actions: [
                        {
                            id: "start_meeting",
                            icon: "fa fa-video-camera",
                            btnText: _t("Meeting"),
                            onClick: () => this.store.startMeeting(),
                        },
                    ],
                    matchesThread: (t) =>
                        t.channel?.channel_type === "group" &&
                        t.channel.self_member_id?.is_pinned &&
                        t.channel.default_display_mode === "video_full_screen",
                };
            },
            eager: true,
        });
    },
});
