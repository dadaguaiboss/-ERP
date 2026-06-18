import { Component, props, signal, types, useListener } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { Many2XAutocomplete } from "@web/views/fields/relational_utils";

export class ActivityAssignPopover extends Component {
    static template = "mail.ActivityAssignPopover";
    static components = { Many2XAutocomplete };

    setup() {
        super.setup();
        this.store = useService("mail.store");
        this.orm = useService("orm");
        this.props = props(
            {
                activity: types.instanceOf(this.store["mail.activity"].Class),
                "close?": types.function([types.instanceOf(MouseEvent)]),
                "hasHeader?": types.boolean(),
                onActivityChanged: types.function([
                    types.instanceOf(this.store["mail.thread"].Class),
                ]),
            },
            { hasHeader: false }
        );
        this.userId = signal(this.props.activity.user_id?.id || false);
        this.userName = signal(this.props.activity.user_id?.name || "");
        this.disableAssignButton = signal(false);
        useListener(window, "keydown", (ev) => this.onKeydown(ev));
    }

    get domain() {
        return [["share", "=", false]];
    }

    onKeydown(ev) {
        if (ev.key === "Escape" && this.props.close) {
            this.props.close();
        }
    }

    onSelect(records) {
        if (!records) {
            this.userId.set(false);
            this.userName.set(record.label || "");
            return;
        }
        const record = records[0];
        this.userId.set(record?.id || false);
        this.userName.set(record?.display_name || record?.name || "");
    }

    async onClickAssign() {
        if (this.disableAssignButton()) {
            return;
        }
        const { res_id, res_model } = this.props.activity;
        const thread = this.store["mail.thread"].insert({ model: res_model, id: res_id });
        this.disableAssignButton.set(true);
        try {
            await this.orm.write("mail.activity", [this.props.activity.id], {
                user_id: this.userId() || false,
            });
            this.props.onActivityChanged(thread);
            await thread.fetchNewMessages();
        } finally {
            this.disableAssignButton.set(false);
        }
        if (this.props.close) {
            this.props.close();
        }
    }
}
