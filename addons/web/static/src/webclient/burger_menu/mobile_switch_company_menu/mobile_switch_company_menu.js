import { SwitchCompanyMenu } from "@web/webclient/switch_company_menu/switch_company_menu";

export class MobileSwitchCompanyMenu extends SwitchCompanyMenu {
    static template = "web.MobileSwitchCompanyMenu";

    setup() {
        super.setup();
        this.state.isOpen = false;
    }

    get isCollapsible() {
        return this.allowedCompaniesWithAncestorsCount > 9;
    }

    get show() {
        return !this.isCollapsible || this.state.isOpen;
    }

    toggleCollapsible() {
        if (this.isCollapsible) {
            this.state.isOpen = !this.state.isOpen;
        }
    }
}
