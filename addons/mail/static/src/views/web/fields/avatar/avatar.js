import { usePopover } from "@web/core/popover/popover_hook";
import { AvatarCard } from "@mail/core/web/avatar_card/avatar_card";

import { Component, props, types } from "@odoo/owl";

export class Avatar extends Component {
    static template = "mail.Avatar";

    setup() {
        this.props = props(
            {
                "btnClasses?": types.boolean(),
                "canOpenPopover?": types.boolean(),
                "cssClass?": types.or([types.string(), types.record(types.boolean())]),
                "displayName?": types.string(),
                "noSpacing?": types.boolean(),
                resId: types.number(),
                resModel: types.string(),
                "uniqueId?": types.number(),
            },
            { canOpenPopover: true }
        );
        this.avatarCard = usePopover(AvatarCard);
    }

    get canOpenPopover() {
        return this.props.canOpenPopover && !this.env.isSmall && !!this.props.resId;
    }

    get popoverProps() {
        return {
            id: this.props.resId,
            model: this.props.resModel,
        };
    }

    get src() {
        let src = `/web/image/${this.props.resModel}/${this.props.resId}/avatar_128`;
        if (this.props.uniqueId) {
            src += `?unique=${this.props.uniqueId}`;
        }
        return src;
    }

    onClickAvatar(ev) {
        const target = ev.currentTarget;
        if (!this.avatarCard.isOpen && this.canOpenPopover) {
            this.avatarCard.open(target, this.popoverProps);
        }
    }
}
