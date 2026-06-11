import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { onWillStart } from "@odoo/owl";
import { useCachedModel } from "@html_builder/core/cached_model_utils";
import { registry } from "@web/core/registry";
import { WebsiteBorderConfigurator } from "@website/builder/plugins/options/website_border_configurator_option";

export class PortalCardVisibilityOption extends BaseOptionComponent {
    static id = "portal_card_visibility_option";
    static template = "website.PortalCardVisibilityOption";

    setup() {
        super.setup();
        this.cachedModel = useCachedModel();
        onWillStart(async () => {
            this.entries = await this.cachedModel.ormSearchRead(
                "portal.entry",
                ["&", ["is_config_card", "!=", true], ["category", "!=", "alert"]],
                ["name", "id"]
            );
        });
    }
}

export class PortalOption extends BaseOptionComponent {
    static id = "portal_option";
    static template = "website.PortalOption";
    static components = {
        WebsiteBorderConfigurator,
    };
}

registry.category("website-options").add(PortalCardVisibilityOption.id, PortalCardVisibilityOption);
registry.category("website-options").add(PortalOption.id, PortalOption);
