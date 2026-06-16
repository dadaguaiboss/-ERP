import { Thread } from "@mail/core/common/thread_model";
import { fields } from "@mail/model/misc";

import { patch } from "@web/core/utils/patch";
import { router } from "@web/core/browser/router";
import { ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { _t } from "@web/core/l10n/translation";

/** @type {import("models").Thread} */
const threadModelPatch = {
    setup() {
        super.setup(...arguments);
        /**
         * Inverse of discuss.thread, useful to efficiently check whether this thread is the one
         * currently displayed in discuss app.
         */
        this.discussAppAsThread = fields.One("DiscussApp", {
            inverse: "thread",
            /** @this {import("models").Thread} */
            onUpdate() {
                if (!this.discussAppAsThread && this.channel?.parent_channel_id) {
                    this.channel.isLocallyPinned = false;
                }
            },
        });
        this.messagingMenuTabs = fields.Many("MessagingMenuTab", {
            inverse: "threads",
            /** @this {import("models").Thread} */
            compute() {
                return this.store.messagingMenu.tabs.filter(
                    (tab) =>
                        tab.matchesThread(this) || tab.filters.some((f) => f.matchesThread?.(this))
                );
            },
            eager: true,
        });
        this.primaryMessagingMenuTab = fields.One("MessagingMenuTab", {
            /** @this {import("models").Thread} */
            compute() {
                return this.messagingMenuTabs[0];
            },
        });
        this.messagingMenuTabsWithCounter = fields.Many("MessagingMenuTab", {
            inverse: "threadsWithCounter",
            /** @this {import("models").Thread} */
            compute() {
                return this._computeMessagingMenuTabsWithCounter();
            },
            eager: true,
        });
    },
    _computeMessagingMenuTabsWithCounter() {},
    /** @param {boolean} pushState */
    setAsDiscussThread(pushState) {
        if (pushState === undefined) {
            pushState = !this.discussAppAsThread;
        }
        this.store.discuss.thread = this;
        if (pushState) {
            this.setActiveURL();
        }
        if (this.store.env.services.ui.isSmall && !this.store.is_welcome_page_displayed) {
            this.open({ focus: true });
        }
    },

    setActiveURL() {
        const activeId = `discuss.channel_${this.id}`;
        router.pushState({ active_id: activeId });
        if (
            this.store.action_discuss_id &&
            this.store.env.services.action?.currentController?.action.id ===
                this.store.action_discuss_id
        ) {
            // Keep the action stack up to date (used by breadcrumbs).
            this.store.env.services.action.currentController.action.context.active_id = activeId;
        }
    },
    /** @param {string} body */
    async askLeaveConfirmation(body) {
        await new Promise((resolve) => {
            this.store.env.services.dialog.add(ConfirmationDialog, {
                body: body,
                confirmLabel: _t("Leave Conversation"),
                confirm: resolve,
                cancel: () => {},
            });
        });
    },
};
patch(Thread.prototype, threadModelPatch);
