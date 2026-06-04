import { Dialog } from "@web/core/dialog/dialog";
import { patch } from "@web/core/utils/patch";

patch(Dialog.prototype, {
    /**
     * @override
     */
    onEscape() {
        if (this.data.model === "mail.compose.message" ||
            this.data.model === "mail.scheduled.message"
        ) {
            return;
        }
        super.onEscape();
    },
});
