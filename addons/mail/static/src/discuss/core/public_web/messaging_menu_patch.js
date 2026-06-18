import { MessagingMenu } from "@mail/core/public_web/messaging_menu/messaging_menu";
import { useSearch } from "@mail/utils/common/hooks";

import { computed, useEffect } from "@odoo/owl";

import { normalize } from "@web/core/l10n/utils";
import { patch } from "@web/core/utils/patch";

patch(MessagingMenu.prototype, {
    setup() {
        super.setup(...arguments);
        this.channels = computed(() => {
            const channels = this.searchTerm()
                ? this.channelSearch.results
                : this.props.activeTab().channels;
            return this.activeFilter()?.matchesChannel
                ? channels.filter(this.activeFilter().matchesChannel)
                : channels;
        });
        this.channelSearch = useSearch({
            fetch: (term) =>
                this.props.activeTab().loadMore({
                    filterKey: this.selectedFilterId(),
                    searchTerm: term,
                }),
            filter: (term) =>
                this.props
                    .activeTab()
                    .channels.filter((c) => normalize(c.displayName).includes(normalize(term))),
            deps: () => [this.props.activeTab().channels],
        });
        this.isEmpty = computed(
            () => !this.channels().length && !this.messages().length && !this.hasPreviews
        );
        useEffect(() => {
            if (this.props.activeTab().displayMode === "channel") {
                this.channelSearch.searchTerm = this.searchTerm();
            }
        });
    },
});
