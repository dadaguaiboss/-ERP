import { MessagingMenuEmpty } from "@mail/core/public_web/messaging_menu/messaging_menu_empty";

import { useService } from "@web/core/utils/hooks";

export class MessagingMenuEmptyLivechat extends MessagingMenuEmpty {
    static template = "im_livechat.MessagingMenuEmptyLivechat";

    setup() {
        super.setup(...arguments);
        this.actionService = useService("action");
    }

    openLivechatKanban() {
        this.actionService.doAction("im_livechat.im_livechat_channel_action");
    }
}
