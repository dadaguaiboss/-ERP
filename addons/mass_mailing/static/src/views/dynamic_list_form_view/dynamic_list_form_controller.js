import { FormController } from "@web/views/form/form_controller";

export class DynamicListFormController extends FormController {
    saveForLaterButtonClicked(params = {}) {
        return this.saveButtonClicked({ ...params, isSaveForLater: true });
    }
}
