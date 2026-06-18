import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { registry } from "@web/core/registry";
import { WebsiteBorderConfigurator } from "@website/builder/plugins/options/website_border_configurator_option";

export class FooterBorderOption extends BaseOptionComponent {
    static id = "footer_border_option";
    static components = {
        WebsiteBorderConfigurator,
    };
    static template = "website.FooterBorder";
}

registry.category("website-options").add(FooterBorderOption.id, FooterBorderOption);
