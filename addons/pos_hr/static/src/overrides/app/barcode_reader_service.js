import { patch } from "@web/core/utils/patch";
import { BarcodeReader } from "@point_of_sale/app/barcode/barcode_reader_service";

patch(BarcodeReader.prototype, {
    async handleUnknownBarcode(code) {
        const cashierCbs = this.getCbMaps()
            .map((cbMap) => cbMap.cashier)
            .filter(Boolean);
        if (cashierCbs.length && this.pos?.getEmployeeByBadge(code.code)) {
            if (this.isSelectingCashier) {
                return;
            }
            this.isSelectingCashier = true;
            try {
                for (const cashierCb of cashierCbs) {
                    await cashierCb(code);
                }
            } finally {
                this.isSelectingCashier = false;
            }
            return;
        }
        return super.handleUnknownBarcode(code);
    },
});
