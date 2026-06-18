import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { registry } from "@web/core/registry";
import { WebsiteBorderConfigurator } from "@website/builder/plugins/options/website_border_configurator_option";

export class PriceListBoxedDescriptionOption extends BaseOptionComponent {
    static id = "price_list_boxed_description_option";
    static template = "website.PriceListBoxedDescriptionOption";
    static components = { WebsiteBorderConfigurator };
}

registry
    .category("website-options")
    .add(PriceListBoxedDescriptionOption.id, PriceListBoxedDescriptionOption);
