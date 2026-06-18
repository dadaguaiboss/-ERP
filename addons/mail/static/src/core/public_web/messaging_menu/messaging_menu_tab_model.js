import { fields, Record } from "@mail/model/export";
import { compareDatetime } from "@mail/utils/common/misc";

import { Domain } from "@web/core/domain";
import { _t } from "@web/core/l10n/translation";

export class MessagingMenuTab extends Record {
    static id = "id";
    static LOAD_MORE_LIMIT = 20;

    messagingMenuAsVisibleTab = fields.One("MessagingMenu", {
        inverse: "visibleTabs",
        compute() {
            if (!this.isShown) {
                return;
            }
            return this.store.messagingMenu;
        },
        eager: true,
    });
    // TODO TSM - asTabs
    messagingMenuAsTab = fields.One("MessagingMenu", {
        inverse: "tabs",
        compute() {
            return this.store.messagingMenu;
        },
        eager: true,
    });
    /**
     * What's displayed in the tab (e.g. Inbox/History/Bookmarks display messages while
     * other tabs display channels).
     * @type {"message"}
     */
    displayMode;
    /**
     * ORM domain filtering which messages belong to this tab. Used both for
     * lazy-loading tab content and for computing the counter badge. Domain can be omitted
     * when the tab only exists client side (e.g. notification tab).
     *
     * @type {?Array}
     */
    domain;
    /**
     *  Filters shown as buttons next to the search bar.
     *
     * @type {{id: string, btnText: string, domain: [], matchesChannel?: (t: any) => boolean, matchesMessage?: (m: any) => boolean}}
     */
    filters = [];
    /**
     * Actions available next to the search bar.
     *
     * @type {{id: string, btnText: string, icon?: string, isDisabled?: () => boolean, onClick: () => void}}
     */
    actions = [];
    /**
     * @type {{ title?: string, subtitle?: string, component?: typeof import("@odoo/owl").Component }}
     */
    emptyState = { title: _t("Nothing here yet.") };
    /** Hide the tab from the devtools if really bothered. */
    hidden = fields.Attr(false, { localStorage: true, eager: true });
    /** Hide the tab when it has no content. */
    hideWhenEmpty = false;
    /** @type {string} */
    activeIcon;
    /** @type {string} */
    icon;
    /**
     * Loading status for each filter (`null` means no filter). Used for lazy-loading as a
     * filter returning less results that expected doesn't mean another one, or no filter
     * is fully loaded.
     *
     * @type {{[name: string]: "idle"|"loading"|"loaded"}}
     */
    loadingStatusByFilterId = {};
    /**
     * Visual style of the counter badge. Does not affect what is counted.
     * - "unread": Red badge, also contributes to the global counter.
     * - "count": Gray badge, informational only.
     * @type {"unread"|"count"}
     */
    counterStyle = "unread";
    /** Additional counter not tracked server-side (e.g. failures, push permission request). */
    extraCounter = fields.Attr(0, {
        compute() {
            if (!this.eq(this.store.messagingMenu?.notificationHubTab)) {
                return 0;
            }
            return (
                (this.store.shouldAskPushPermission ? 1 : 0) +
                this.store.failures.reduce((acc, failure) => acc + failure.notifications.length, 0)
            );
        },
    });
    /** Message IDs that were unread at init time, used to compute `counter`. */
    init_unread_ids = [];
    /** @type {string} */
    id;
    label;
    /**
     * Determine if a message should be included in this tab. Centralizes membership
     * logic to avoid scattering it across tab definitions and message model patches.
     *
     * @type {(message: import("models").Message) => boolean}
     */
    matchesMessage = () => false;
    messages = fields.Many("mail.message", {
        inverse: "messagingMenuTabsAsMessage",
        sort(m1, m2) {
            return compareDatetime(m2.create_date, m1.create_date) || m2.id - m1.id;
        },
    });
    sequence = 0;
    counter = fields.Attr(0, {
        compute() {
            return this._computeCounter();
        },
    });

    _computeCounter() {
        const unloadedUnreadCount = this.init_unread_ids.filter(
            (id) => !this.store["mail.message"].get(id)
        ).length;
        return this.messages.length + unloadedUnreadCount + this.extraCounter;
    }

    /** Returns the response key and local collection used by `loadMore`, per display mode. */
    get loadMoreTarget() {
        return { resultKey: "messages", collection: this.messages };
    }

    get isShown() {
        return !this.hidden && (!this.hideWhenEmpty || this.counter > 0);
    }

    async loadMore({ filterKey = null, searchTerm } = {}) {
        if (!this.domain) {
            return;
        }
        const status = this.loadingStatusByFilterId[filterKey] ?? "idle";
        if (status !== "idle") {
            return;
        }
        this.loadingStatusByFilterId[filterKey] = "loading";
        try {
            const { resultKey, collection } = this.loadMoreTarget;
            const knownIds = collection.map((r) => r.id);
            const filter = this.filters.find((f) => f.id === filterKey);
            const result = await this.store.fetchStoreData(
                "/mail/messaging_menu/load_more",
                {
                    display_mode: this.displayMode,
                    domain: Domain.and([
                        filter?.domain ?? this.domain,
                        [["id", "not in", knownIds]],
                    ]).toList({}),
                    limit: MessagingMenuTab.LOAD_MORE_LIMIT,
                    search_term: searchTerm,
                },
                { requestData: true }
            );
            if (!searchTerm && result[resultKey].length < MessagingMenuTab.LOAD_MORE_LIMIT) {
                this.loadingStatusByFilterId[filterKey] = "loaded";
            }
        } finally {
            if (this.loadingStatusByFilterId[filterKey] !== "loaded") {
                this.loadingStatusByFilterId[filterKey] = "idle";
            }
        }
    }
}

MessagingMenuTab.register();
