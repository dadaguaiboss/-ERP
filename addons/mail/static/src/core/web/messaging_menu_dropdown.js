import { DiscussAvatar } from "@mail/core/common/discuss_avatar";
import { MessagingMenu } from "@mail/core/public_web/messaging_menu/messaging_menu";
import { useDiscussSystray } from "@mail/utils/common/hooks";

import { Component, signal } from "@odoo/owl";

import { Dropdown } from "@web/core/dropdown/dropdown";
import { useDropdownState } from "@web/core/dropdown/dropdown_hooks";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";

export class MessagingMenuDropdown extends Component {
    static components = { DiscussAvatar, MessagingMenu, Dropdown };
    static template = "mail.MessagingMenuDropdown";

    setup() {
        super.setup();
        this.discussSystray = useDiscussSystray();
        this.store = useService("mail.store");
        this.ui = useService("ui");
        this.dropdown = useDropdownState();
        this.activeTab = signal(this.store.messagingMenu.visibleTabs[0]);
    }
}

registry
    .category("systray")
    .add("mail.messaging_menu", { Component: MessagingMenuDropdown }, { sequence: 25 });
