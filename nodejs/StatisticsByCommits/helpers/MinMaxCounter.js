"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class MinMaxCounter {
    constructor(value, data) {
        this.min = Infinity;
        this.max = -Infinity;
        this.minData = undefined;
        this.maxData = undefined;
        if (value || value === 0)
            this.update(value, data);
    }
    update(value, data) {
        if (!value && value !== 0)
            return;
        if (this.min > value) {
            this.min = value;
            this.minData = data;
        }
        if (this.max < value) {
            this.max = value;
            this.maxData = data;
        }
    }
    clear() {
        this.min = Infinity;
        this.max = -Infinity;
        this.minData = undefined;
        this.maxData = undefined;
    }
}
exports.default = MinMaxCounter;
