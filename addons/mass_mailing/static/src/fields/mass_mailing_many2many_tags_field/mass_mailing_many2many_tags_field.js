import { registry } from "@web/core/registry";
import {
    many2ManyTagsField,
    Many2ManyTagsField,
} from "@web/views/fields/many2many_tags/many2many_tags_field";
import { useOpenMany2XRecord } from "@web/views/fields/relational_utils";

export class MassMailingMany2ManyTagsField extends Many2ManyTagsField {
    setup() {
        super.setup();
        this.openMany2xRecord = useOpenMany2XRecord({
            resModel: this.relation,
            activeActions: {
                create: false,
                write: true,
            },
            onRecordSaved: async (record) => {
                await this.props.record.save();
                const records = this.props.record.data[this.props.name].records;
                return Promise.all([
                    records.find((r) => r.resId === record.resId).load(),
                    this.props.record.load(),
                ]);
            },
        });
    }
}

export const massMailingMany2ManyTagsField = {
    ...many2ManyTagsField,
    component: MassMailingMany2ManyTagsField,
};

registry.category("fields").add("mailing_many2many_tags", massMailingMany2ManyTagsField);
