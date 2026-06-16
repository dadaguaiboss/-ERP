declare module "models" {
    import { MessagingMenu as MessagingMenuClass } from "@mail/core/public_web/messaging_menu/messaging_menu_model";
    import { MessagingMenuTab as MessagingMenuTabClass } from "@mail/core/public_web/messaging_menu/messaging_menu_tab_model";

    export interface MessagingMenu extends MessagingMenuClass {}
    export interface MessagingMenuTab extends MessagingMenuTabClass {}

    export interface Store {
        MessagingMenu: StaticMailRecord<MessagingMenu, typeof MessagingMenuClass>;
        MessagingMenuTab: StaticMailRecord<MessagingMenuTab, typeof MessagingMenuTabClass>;
    }

    export interface Models {
        MessagingMenu: MessagingMenu;
        MessagingMenuTab: MessagingMenuTab;
    }
}
