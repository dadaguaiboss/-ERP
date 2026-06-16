import { DiscussSearch } from "@mail/core/public_web/discuss_search";
import { MessagingMenuEmpty } from "@mail/core/public_web/messaging_menu/messaging_menu_empty";
import { MessagingMenuItem } from "@mail/core/public_web/messaging_menu/messaging_menu_item";
import { useSearch, useVisible } from "@mail/utils/common/hooks";

import { Component, computed, props, signal, types, untrack, useEffect } from "@odoo/owl";

import { isDisplayStandalone, isIOS, isMobileOS } from "@web/core/browser/feature_detection";
import { _t } from "@web/core/l10n/translation";
import { normalize } from "@web/core/l10n/utils";
import { useService } from "@web/core/utils/hooks";

export class MessagingMenu extends Component {
    static components = { DiscussSearch, MessagingMenuItem, MessagingMenuEmpty };
    static template = "mail.MessagingMenu";

    autofocus = signal(0);
    activeFilter = computed(() => {
        const id = this.selectedFilterId();
        return id ? this.props.activeTab().filters.find((f) => f.id === id) : null;
    });
    threads = computed(() => {
        const threads = this.searchTerm()
            ? this.threadSearch.results
            : this.props.activeTab().threads;
        return this.activeFilter()?.matchesThread
            ? threads.filter(this.activeFilter().matchesThread)
            : threads;
    });
    isEmpty = computed(
        () => !this.threads().length && !this.messages().length && !this.hasPreviews
    );
    isIosPwa = isIOS() && isDisplayStandalone();
    isMobileOS = isMobileOS;
    messages = computed(() => {
        const messages = this.searchTerm()
            ? this.messageSearch.results
            : this.props.activeTab().messages;
        return this.activeFilter()?.matchesMessage
            ? messages.filter(this.activeFilter().matchesMessage)
            : messages;
    });
    searchTerm = signal("");
    selectedFilterId = signal(null);

    setup() {
        super.setup();
        this.ui = useService("ui");
        this.store = useService("mail.store");
        this.props = props({
            "close?": types.function(),
            activeTab: types.signal(types.instanceOf(this.store["MessagingMenuTab"].Class)),
            onTabChange: types.function([types.instanceOf(this.store["MessagingMenuTab"].Class)]),
        });
        this.threadSearch = useSearch({
            fetch: (term) =>
                this.props.activeTab().loadMore({
                    filterKey: this.selectedFilterId(),
                    searchTerm: term,
                }),
            filter: (term) =>
                this.props
                    .activeTab()
                    .threads.filter((t) => normalize(t.displayName).includes(normalize(term))),
            deps: () => [this.props.activeTab().threads],
        });
        this.messageSearch = useSearch({
            fetch: (term) =>
                this.props.activeTab().loadMore({
                    filterKey: this.selectedFilterId(),
                    searchTerm: term,
                }),
            filter: (term) =>
                this.props.activeTab().messages.filter((m) => {
                    const normalizedTerms = normalize(term);
                    return (
                        normalize(m.thread?.displayName).includes(normalizedTerms) ||
                        normalize(m.authorName).includes(normalizedTerms) ||
                        normalize(m.inlineBody).includes(normalizedTerms)
                    );
                }),
            deps: () => [this.props.activeTab().messages],
        });
        useVisible("load-more", (isVisible) => {
            if (isVisible) {
                this.props.activeTab().loadMore({
                    filterKey: this.selectedFilterId(),
                    searchTerm: this.searchTerm() || undefined,
                });
            }
        });
        useEffect(() => {
            const tab = this.props.activeTab();
            if (tab.displayMode === "channel") {
                this.threadSearch.searchTerm = this.searchTerm();
            } else {
                this.messageSearch.searchTerm = this.searchTerm();
            }
        });
        useEffect(() => {
            const tab = this.props.activeTab();
            const filterId = this.selectedFilterId();
            untrack(() => {
                if (!(filterId in tab.filterStatusByKey)) {
                    tab.loadMore({ filterKey: filterId });
                }
            });
            if (this.inDropdown) {
                this.autofocus.set(this.autofocus() + 1);
            }
        });
        useEffect(() => {
            void this.props.activeTab().id;
            this.selectedFilterId.set(null);
        });
    }

    get hasPreviews() {
        return false;
    }

    get noSearchResultText() {
        return this.searchTerm() ? _t('No results for "%s".', this.searchTerm()) : "";
    }

    onNavbarWheel(ev) {
        ev.currentTarget.scrollLeft += ev.deltaY;
    }

    onClickItem(message, thread) {
        if (message?.thread) {
            if (message.needaction) {
                message.setDone();
            }
            message.thread.highlightMessage = message;
            message.thread.open({ focus: true, fromMessagingMenu: true, bypassCompact: true });
        } else {
            thread?.open({ focus: true, fromMessagingMenu: true, bypassCompact: true });
        }
        this.props.close?.();
    }

    onClickAction(action) {
        action.onClick();
        this.props.close?.();
    }

    get inDropdown() {
        return Boolean(!this.isMobileOS() && this.props.close);
    }
}
