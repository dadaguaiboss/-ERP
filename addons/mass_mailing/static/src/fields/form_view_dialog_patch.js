import { patch } from "@web/core/utils/patch";
import { FormViewDialog } from "@web/views/view_dialogs/form_view_dialog";

/**
 * When saving a crafted domain as a dynamic list using the domain
 * widget, and choosing `save for later`, the domain should only be
 * saved and not applied. So we should pass this information to the
 * domainSavable widget (`save_for_later`), in order to execute the
 * correct workflow for the given context.
 */
patch(FormViewDialog.prototype, {
    setup() {
        super.setup();
        const originalSaveRecord = this.viewProps.saveRecord;
        this.viewProps.saveRecord = async (record, params) => {
            let context = {};
            try {
                context = params.context ? JSON.parse(params.context.replace(/'/g, '"')) : {};
            } catch {
                context = params.context;
            }

            record._saveForLater = !!context.save_for_later;
            return originalSaveRecord(record, params);
        };
    },
});
