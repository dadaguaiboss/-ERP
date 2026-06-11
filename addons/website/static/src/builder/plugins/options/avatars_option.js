import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { registry } from "@web/core/registry";
import { WebsiteBorderConfigurator } from "@website/builder/plugins/options/website_border_configurator_option";

export class AvatarsOption extends BaseOptionComponent {
    static id = "avatars_option";
    static template = "website.AvatarsOption";
    static components = {
        WebsiteBorderConfigurator,
    };
}

registry.category("website-options").add(AvatarsOption.id, AvatarsOption);
