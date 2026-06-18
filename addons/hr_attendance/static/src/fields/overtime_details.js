import { Component, onWillStart, onWillUpdateProps, proxy } from "@odoo/owl";
import { formatFloatTime } from "@web/views/fields/formatters";
import { ListArchParser } from "@web/views/list/list_arch_parser";
import { ListRenderer } from "@web/views/list/list_renderer";
import { extractFieldsFromArchInfo } from "@web/model/relational_model/utils";
import { parseXML } from "@web/core/utils/xml";
import { registry } from "@web/core/registry";
import { RelationalModel } from "@web/model/relational_model/relational_model";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { usePopover } from "@web/core/popover/popover_hook";
import { useService } from "@web/core/utils/hooks";
import { useSubEnv, useRef } from "@web/owl2/utils";

const RES_MODEL = "hr.attendance.overtime.line";
const OVERTIME_DETAILS_LIST_VIEW_REF = "hr_attendance.hr_attendance_overtime_line_popover_view_list";

export class OvertimeDetailsPopover extends Component {
    static template = "hr_attendance.OvertimeDetailsPopover";
    static components = { ListRenderer };
    static props = { close: Function, domain: Array };

    setup() {
        this.orm = useService("orm");
        this.viewService = useService("view");
        this.config = {
            ...(this.env.config || {}),
            viewId: false,
        };
        useSubEnv({ config: this.config });
        onWillStart(async () => {
            await this.loadListView();
        });
    }

    async loadListView() {
       const { fields, relatedModels, views } = await this.viewService.loadViews({
            resModel: RES_MODEL,
            context: {
                ...this.props.context,
                list_view_ref: OVERTIME_DETAILS_LIST_VIEW_REF,
            },
            views: [[false, "list"]],
        });
        const archInfo = new ListArchParser().parse(
            parseXML(views.list.arch),
            relatedModels,
            RES_MODEL
        );
        const { activeFields, fields: listFields } = extractFieldsFromArchInfo(
            archInfo,
            fields
        );
        this.archInfo = archInfo;
        this.model = new RelationalModel(
            this.env,
            {
                config: {
                    resModel: RES_MODEL,
                    fields: listFields,
                    activeFields,
                    context: {},
                    domain: [],
                    groupBy: [],
                    orderBy: [],
                },
                limit: archInfo.limit,
                countLimit: archInfo.countLimit,
                defaultOrderBy: archInfo.defaultOrder,
                groupsLimit: archInfo.groupsLimit,
            },
            {
                orm: this.orm,
            }
        );
        await this.model.load({
            context: {},
            domain: this.props.domain,
            groupBy: [],
            orderBy: [],
        });
        this.model.whenReady.resolve();
    }

    get rendererProps() {
        return {
            activeActions: this.archInfo.activeActions,
            archInfo: this.archInfo,
            cycleOnTab: false,
            list: this.model.root,
            openRecord: () => {},
            readonly: true,
        };
    }
}

export class OvertimeDetails extends Component {
    static template = "hr_attendance.OvertimeDetails";
    static props = standardFieldProps;

    static fieldDependencies = [
        {
            name: "linked_overtime_ids",
            type: "one2many",
            relation: "hr.attendance.overtime.line",
        },
    ];

    setup() {
        this.orm = useService("orm");
        this.popover = usePopover(OvertimeDetailsPopover);
        this.widgetRef = useRef("overtimeDetails");
        this.state = proxy({
            totalDuration: 0,
        });

        onWillStart(() => this.loadDataFromServer());

        onWillUpdateProps(() => this.loadDataFromServer());
    }

    async loadDataFromServer(props = this.props) {
        debugger;
        console.log("props in loadDataFromServer", props)
        const ids = props.record.data.linked_overtime_ids.currentIds || [];
        console.log("ids in loadDataFromServer", ids)
        if (!ids.length) {
            this.state.totalDuration = 0;
            return;
        }
        const lines = await this.orm.read(
            RES_MODEL,
            ids,
            ["manual_duration"]
        );
        this.state.totalDuration = lines.reduce(
            (sum, line) => sum + (line.manual_duration || 0),
            0
        );
    }

    get formattedTotal() {
        return formatFloatTime(this.state.totalDuration);
    }

    get overtimeLineDomain() {
        const ids = this.overtimeList?.currentIds || [];
        return ids.length
            ? [["id", "in", ids]]
            : [["id", "=", false]];
    }

    async onClickDetails() {
        const list = this.overtimeList;
        if (list) {
            await list.load();
        }

        this.popover.open(this.widgetRef.el, {
            context: this.props.record.evalContext,
            domain: [["id", "in", this.props.record.data.linked_overtime_ids.currentIds]]
        });
    }
}

export const overtimeDetails = {
    component: OvertimeDetails,
    supportedTypes: ["float"],
};

registry.category("fields").add("overtime_details", overtimeDetails);
