import { MessagingMenuEmptyLivechat } from "@im_livechat/core/public_web/messaging_menu_empty_livechat";

import { MessagingMenu } from "@mail/core/public_web/messaging_menu/messaging_menu_model";
import { fields } from "@mail/model/export";

import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";

patch(MessagingMenu.prototype, {
    setup() {
        super.setup(...arguments);
        this.livechatTab = fields.One("MessagingMenuTab", {
            compute() {
                return {
                    id: "livechat",
                    icon: "fa fa-commenting-o",
                    activeIcon: "fa fa-commenting",
                    label: _t("Live Chats"),
                    sequence: 75,
                    emptyState: {
                        title: _t("No Livechat Session!"),
                        subtitle: _t("Engage with visitors to convert leads or offer services."),
                        component: MessagingMenuEmptyLivechat,
                    },
                    filters: this.store.has_access_livechat
                        ? [
                              {
                                  id: "need_help",
                                  btnText: _t("Help needed"),
                                  domain: [
                                      ["channel_type", "=", "livechat"],
                                      ["livechat_status", "=", "need_help"],
                                  ],
                                  matchesChannel: (c) => c.livechat_status === "need_help",
                              },
                          ]
                        : [],
                    domain: [
                        ["channel_type", "=", "livechat"],
                        ["self_member_id.is_pinned", "=", true],
                    ],
                    displayMode: "channel",
                    matchesChannel: (c) =>
                        c.channel_type === "livechat" &&
                        (c.self_member_id?.is_pinned || c.isLocallyPinned),
                };
            },
            eager: true,
        });
    },
});
