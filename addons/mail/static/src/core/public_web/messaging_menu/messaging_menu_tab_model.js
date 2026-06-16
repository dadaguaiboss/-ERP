import { threadCompareRegistry } from "@mail/core/common/thread_compare";
import { fields, Record } from "@mail/model/export";
import { compareDatetime } from "@mail/utils/common/misc";

import { Domain } from "@web/core/domain";
import { _t } from "@web/core/l10n/translation";

export class MessagingMenuTab extends Record {
    static id = "id";

    threads = fields.Many("mail.thread", {
        inverse: "messagingMenuTabs",
        sort(t1, t2) {
            for (const fn of threadCompareRegistry.getAll()) {
                const result = fn(t1, t2);
                if (result !== undefined) {
                    return result;
                }
            }
            if (t1.localId === t2.localId) {
                return 0;
            }
            return t2.localId > t1.localId ? 1 : -1;
        },
    });
    threadsWithCounter = fields.Many("mail.thread", { inverse: "messagingMenuTabsWithCounter" });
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
    messagingMenuAsTab = fields.One("MessagingMenu", {
        inverse: "tabs",
        compute() {
            return this.store.messagingMenu;
        },
        eager: true,
    });
    /** @type {"channel"|"message"} */
    displayMode = "channel";
    /**
     * ORM domain filtering which channels/messages belong to this tab. Used both for
     * lazy-loading tab content and for computing the counter badge. Domain can be omitted
     * when the tab only exists client side (e.g. notification tab).
     *
     * @type {?Array}
     */
    domain;
    /**
     *  Filters shown as buttons next to the search bar.
     *
     * @type {{id: string, btnText: string, domain: [], matchesThread?: (t: any) => boolean, matchesMessage?: (m: any) => boolean}}
     */
    filters = [];
    /**
     * Actions available next to the search bar.
     *
     * @type {{id: string, btnText: string, icon?: string, onClick: () => void}}
     */
    actions = [];
    /**
     * Loading status for each filter (`null` means no filter). Used for lazy-loading as a
     * filter returning less results that expected doesn't mean another one, or no filter
     * is fully loaded.
     *
     * @type {{[name: string]: "idle"|"loading"|"loaded"}}
     */
    filterStatusByKey = {};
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
     * Visual style of the counter badge. Does not affect what is counted: message tabs
     * always count all items in their domain, channel tabs always count unreads.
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
    /** Channel or message IDs that were unread at init time, used to compute `counter`. */
    init_unread_ids = [];
    /** @type {string} */
    id;
    label;
    /**
     * Determine if a thread should be included in this tab. Centralizes membership
     * logic to avoid scattering it across tab definitions and thread model patches.
     *
     * @type {(thread: import("models").Thread) => boolean}
     */
    matchesThread = () => false;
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
            if (this.displayMode === "message") {
                const unloadedUnreadCount = this.init_unread_ids.filter(
                    (id) => !this.store["mail.message"].get(id)
                ).length;
                return this.messages.length + unloadedUnreadCount + this.extraCounter;
            }
            const unloadedUnreadCount = this.init_unread_ids.filter((id) => {
                const channel = this.store["discuss.channel"].get(id);
                return !channel || channel.fetchChannelInfoState !== "fetched";
            }).length;
            return this.threadsWithCounter.length + unloadedUnreadCount + this.extraCounter;
        },
    });

    get isShown() {
        if (this.hidden) {
            return false;
        }
        if (this.hideWhenEmpty) {
            return this.counter > 0;
        }
        return true;
    }

    async loadMore({ filterKey = null, searchTerm } = {}) {
        if (!this.domain) {
            return;
        }
        const status = this.filterStatusByKey[filterKey] ?? "idle";
        if (status !== "idle") {
            return;
        }
        this.filterStatusByKey[filterKey] = "loading";
        const [resultKey, collection] =
            this.displayMode === "message"
                ? ["messages", this.messages]
                : ["channel_ids", this.threads];
        try {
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
                    limit: 20,
                    search_term: searchTerm,
                },
                { requestData: true }
            );
            if (!searchTerm && result[resultKey].length < 20) {
                this.filterStatusByKey[filterKey] = "loaded";
            }
        } finally {
            if (this.filterStatusByKey[filterKey] !== "loaded") {
                this.filterStatusByKey[filterKey] = "idle";
            }
        }
    }
}

MessagingMenuTab.register();
