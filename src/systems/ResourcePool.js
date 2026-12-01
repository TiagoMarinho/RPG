import { clamp } from "../utilities/math.js";
import EventEmitter from "../utilities/EventEmitter.js";

export default class ResourcePool {
    #amount;
    #max;
    #min;
    emitter = new EventEmitter();

    static EVENTS = {
        POOL_CHANGED: "pool changed",
    };

    constructor(max, min = 0, initial = max) {
        this.max = max;
        this.#min = min;
        this.#amount = clamp(initial, min, max);
    }

    get amount() {
        return this.#amount;
    }

    set amount(newAmount) {
        const oldAmount = this.#amount;
        this.#amount = clamp(newAmount, this.#min, this.max);

        if (this.#amount !== oldAmount)
            this.emitter.emit(ResourcePool.EVENTS.POOL_CHANGED, {
                oldAmount,
                newAmount: this.#amount,
            });
    }

    get max() {
        return this.#max;
    }

    set max(newMax) {
        if (this.#max === 0) {
            this.#max = newMax;
            return;
        }
        this.#amount *= newMax / this.#max;
        this.#max = newMax;
    }

    add(amount) {
        const before = this.amount;
        this.amount += amount;
        return this.amount - before;
    }

    remove(amount) {
        const before = this.amount;
        this.amount -= amount;
        return before - this.amount;
    }

    isEmpty() {
        return this.amount === this.#min;
    }

    isFull() {
        return this.amount === this.max;
    }

    fill() {
        this.amount = this.max;
    }

    drain() {
        this.amount = this.#min;
    }
}
