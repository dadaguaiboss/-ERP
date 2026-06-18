import { DynamicListFormController } from "./dynamic_list_form_controller";
import { registry } from "@web/core/registry";
import { formView } from "@web/views/form/form_view";

export const DynamicListFormView = {
    ...formView,
    Controller: DynamicListFormController,
};

registry.category("views").add("dynamic_list_form_view", DynamicListFormView);
