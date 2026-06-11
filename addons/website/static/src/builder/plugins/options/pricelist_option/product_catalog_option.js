import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { registry } from "@web/core/registry";
import { WebsiteBorderConfigurator } from "@website/builder/plugins/options/website_border_configurator_option";

export class ProductCatalogDescriptionOption extends BaseOptionComponent {
    static id = "product_catalog_description_option";
    static template = "website.ProductCatalogDescriptionOption";
    static components = { WebsiteBorderConfigurator };
}

registry
    .category("website-options")
    .add(ProductCatalogDescriptionOption.id, ProductCatalogDescriptionOption);
