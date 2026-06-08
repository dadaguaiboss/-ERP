import { Animation } from "./animation";
import { registry } from "@web/core/registry";
import { patchDynamicContentEntry } from "@web/public/utils";

const AnimationEdit = (I) =>
    class extends I {
        setup() {
            patchDynamicContentEntry(this.dynamicContent, "_root", "t-att-style", (el) => {
                const style = {};
                if (!this.isAnimateOnScroll) {
                    style["animation-play-state"] = undefined;
                    if (!el.classList.contains("o_animating")) {
                        style["animation-name"] = "dummy-none";
                    }
                }
                return style;
            });
            super.setup();
        }

        startAnimation() {
            if (!this.isAnimateOnScroll) {
                // Prevent auto-start sequence in edit mode
                return;
            }
            super.startAnimation();
        }

        destroy() {
            if (super.destroy) {
                super.destroy();
            }
            this.el.classList.remove("o_animate_preview");
            // Clean up the inline dummy animation name so the public interaction starts fresh
            if (!this.isAnimateOnScroll) {
                this.el.style.animationName = "";
            }
        }
    };

registry.category("public.interactions.edit").add("website.animation", {
    Interaction: Animation,
    mixin: AnimationEdit,
});
