import { fields, Record } from "@mail/model/export";

import { _t } from "@web/core/l10n/translation";

export class MessagingMenu extends Record {
    static singleton = true;

    static new() {
        const nav = super.new(...arguments);
        nav.initializeCountersFetcher = nav.store.makeCachedFetchData(
            "/mail/messaging_menu/initialize_counters",
            () => {
                const domain_by_tab_id_by_display_mode = {};
                for (const tab of nav.tabs) {
                    if (tab.domain && !tab.hidden) {
                        domain_by_tab_id_by_display_mode[tab.displayMode] ??= {};
                        domain_by_tab_id_by_display_mode[tab.displayMode][tab.id] = tab.domain;
                    }
                }
                return { domain_by_tab_id_by_display_mode };
            }
        );
        return nav;
    }
    globalCounter = fields.Attr(0, {
        compute() {
            return this._computeGlobalCounter();
        },
    });
    _computeGlobalCounter() {
        return this.visibleTabs.reduce(
            (sum, t) => sum + (t.counterStyle === "unread" ? t.counter ?? 0 : 0),
            0
        );
    }
    /** Extra domain appended to the inbox tab. Empty in core; extended by extensions. */
    get inboxExtraDomain() {
        return [];
    }
    /** Extra domain appended to the history tab. Empty in core; extended by extensions. */
    get historyExtraDomain() {
        return [];
    }
    /** Extra membership predicate AND-ed into the inbox tab. Always true in core. */
    inboxMatchesExtra() {
        return true;
    }
    bookmarkTab = fields.One("MessagingMenuTab", {
        compute() {
            return {
                id: "bookmark",
                counterStyle: "count",
                displayMode: "message",
                domain: [["bookmarked_partner_ids", "=", this.store.self_user?.partner_id?.id]],
                icon: "fa fa-bookmark-o",
                activeIcon: "fa fa-bookmark",
                sequence: 135,
                label: _t("Bookmarks"),
                hideWhenEmpty: true,
                matchesMessage: (msg) => msg.is_bookmarked,
                actions: [
                    {
                        id: "remove-all-bookmarks",
                        btnText: _t("Remove all"),
                        isDisabled: () => !this.bookmarkTab.counter,
                        onClick: () => this.store.removeAllBookmarks(),
                    },
                ],
            };
        },
        eager: true,
    });
    historyTab = fields.One("MessagingMenuTab", {
        compute() {
            if (this.store.self_user?.notification_type !== "inbox") {
                return;
            }
            return {
                id: "history",
                counterStyle: "count",
                displayMode: "message",
                domain: [["needaction", "=", false], ...this.historyExtraDomain],
                icon: "fa fa-history",
                sequence: 120,
                label: _t("History"),
                emptyState: {
                    title: _t("No history messages"),
                    subtitle: _t("Messages marked as read will appear in the history."),
                },
                matchesMessage: (msg) => msg.needaction_done,
            };
        },
        eager: true,
    });
    inboxTab = fields.One("MessagingMenuTab", {
        compute() {
            if (this.store.self_user?.notification_type !== "inbox") {
                return;
            }
            return {
                id: "inbox",
                displayMode: "message",
                domain: [["needaction", "=", true], ...this.inboxExtraDomain],
                icon: "fa fa-inbox",
                sequence: 105,
                label: _t("Inbox"),
                emptyState: {
                    title: _t("You're all caught up!"),
                    subtitle: _t("New messages will appear here."),
                },
                matchesMessage: (msg) => msg.needaction && this.inboxMatchesExtra(msg),
                actions: [
                    {
                        id: "mark-all-read",
                        btnText: _t("Mark all read"),
                        isDisabled: () => !this.inboxTab.counter,
                        onClick: () => this.store.markInboxMessagesAsRead(),
                    },
                ],
            };
        },
        eager: true,
    });
    notificationTab = fields.One("MessagingMenuTab", {
        compute() {
            if (this.store.self_user?.notification_type === "inbox") {
                return;
            }
            return {
                id: "notification",
                displayMode: "message",
                icon: "fa fa-bell-o",
                activeIcon: "fa fa-bell",
                sequence: 60,
                label: _t("Notifications"),
                hideWhenEmpty: true,
            };
        },
        eager: true,
    });

    get notificationHubTab() {
        return this.inboxTab ?? this.notificationTab;
    }
    tabs = fields.Many("MessagingMenuTab", {
        inverse: "messagingMenuAsTab",
        sort(t1, t2) {
            return t1.sequence - t2.sequence || t1.id.localeCompare(t2.id);
        },
    });
    visibleTabs = fields.Many("MessagingMenuTab", {
        inverse: "messagingMenuAsVisibleTab",
        sort(t1, t2) {
            return t1.sequence - t2.sequence || t1.id.localeCompare(t2.id);
        },
    });
}

MessagingMenu.register();
