export default class EventEmitter {
    #listeners = new Map();

    on(event, fn) {
        const set = this.#listeners.get(event) ?? new Set();
        this.#listeners.set(event, set);
        set.add(fn);

        return () => this.off(event, fn);
    }

    off(event, fn) {
        const set = this.#listeners.get(event);
        if (!set) return;
        set.delete(fn);
        if (set.size === 0) this.#listeners.delete(event);
    }

    emit(event, payload) {
        const set = this.#listeners.get(event);
        if (!set) return;
        // copy so listeners can safely unsubscribe during emit
        for (const fn of [...set]) fn(payload);
    }

    clear() {
        this.#listeners.clear();
    }
}
