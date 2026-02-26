import { SuggestionService } from "@mail/core/common/suggestion_service";

import { patch } from "@web/core/utils/patch";

patch(SuggestionService.prototype, {
    getSupportedDelimiters(thread, env) {
        if (env?.reviewChatter) {
            return [];
        }
        return super.getSupportedDelimiters(...arguments);
    },
});
