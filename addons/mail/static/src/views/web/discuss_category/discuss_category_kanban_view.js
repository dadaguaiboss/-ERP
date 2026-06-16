import { DiscussCategoryKanbanRenderer } from "./discuss_category_kanban_renderer";
import { registry } from "@web/core/registry";
import { kanbanView } from "@web/views/kanban/kanban_view";

export const discussCategoryKanbanView = {
    ...kanbanView,
    Renderer: DiscussCategoryKanbanRenderer,
};

registry.category("views").add("discuss_category_kanban", discussCategoryKanbanView);
