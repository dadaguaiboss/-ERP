import { proxy } from "@odoo/owl";
import { registry } from "@web/core/registry";

export const CustomerDisplayDataService = {
    dependencies: ["webrtc"],
    async start(env, services) {
        return this.setup(...arguments);
    },
    async setup(env, { webrtc }) {
        const data = proxy({});

        webrtc.register("customerDisplay", (from, payload) => {
            Object.assign(data, payload);
        });

        webrtc.onPeerConnected((peerId, peerGroup) => {
            if (peerGroup === "terminal") {
                console.log(`On peer Connected Terminal`);
                webrtc.sendSnapshot(peerId, { qwerty: "qwerty" });
            } else if (peerGroup === "customer_display") {
                console.log(`On peer Connected Customer Display`);
                webrtc.sendSnapshot(peerId, { poiuy: "poiuy" });
            }
        });

        webrtc.onSnapshot((from, group, payload) => {
            if (group === "terminal") {
                console.log(`On snapshot from terminal`, payload);
            } else if (group === "customer_display") {
                console.log(`On snapshot from customer display`, payload);
            }
        });

        return data;
    },
};

registry.category("services").add("customer_display_data", CustomerDisplayDataService);
