import { proxy } from "@odoo/owl";
import { registry } from "@web/core/registry";

export const CustomerDisplayDataService = {
    dependencies: ["webrtc"],
    async start(env, services) {
        return this.setup(...arguments);
    },
    async setup(env, { webrtc }) {
        const data = proxy({});
        const pairedDeviceUuid = localStorage.getItem("device_uuid");

        webrtc.register("update_customer_display", (from, payload, deviceUuid) => {
            if (deviceUuid !== pairedDeviceUuid) {
                return;
            }
            Object.assign(data, payload);
        });

        return data;
    },
};

registry.category("services").add("customer_display_data", CustomerDisplayDataService);
