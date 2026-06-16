import { fields, Record } from "@mail/model/export";

export class DiscussApp extends Record {
    static singleton = true;

    INSPECTOR_WIDTH = 300;
    SIDEBAR_WIDTH = 400;
    isActive = false;
    isMemberPanelOpenByDefault = fields.Attr(true, { localStorage: true });
    lastActiveId = fields.Attr(undefined, { localStorage: true });
    thread = fields.One("mail.thread", {
        inverse: "discussAppAsThread",
        /** @this {import("models").DiscussApp} */
        onUpdate() {
            this._threadOnUpdate();
        },
    });
    hasRestoredThread = false;
    sidebarWidth = fields.Attr(undefined, { localStorage: true });

    /** @param {import("@mail/core/common/action").Action} [nextActiveAction] */
    shouldDisableMemberPanelAutoOpenFromClose(nextActiveAction) {
        return true;
    }

    _threadOnUpdate() {
        this.lastActiveId = this.store["mail.thread"].localIdToActiveId(this.thread?.localId);
        if (this.thread) {
            const menu = this.store.messagingMenu;
            if (!this.activeTab?.eq(menu.bookmarkTab)) {
                this.activeTab =
                    this.thread.channel?.primaryMessagingMenuTab ?? menu.visibleTabs[0];
            }
        }
    }
}

DiscussApp.register();
