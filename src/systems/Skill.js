export default class Skill {
    name;
    manaCost = 0;
    cooldown = 0;
    range = 1;
    #remaining = 0;

    constructor({ name, manaCost = 0, cooldown = 0, range = 1 } = {}) {
        this.name = name;
        this.manaCost = manaCost;
        this.cooldown = cooldown;
        this.range = range;
    }

    canUse(caster) {
        if (this.#remaining > 0) return false;
        if (caster.mana.amount < this.manaCost) return false;
        return true;
    }

    execute(caster, world) {
        if (!this.canUse(caster)) return null;

        caster.mana.remove(this.manaCost);
        this.#remaining = this.cooldown;
        return this.cast(caster, world);
    }

    cast(caster, world) {
        return null;
    }

    update(dt) {
        if (this.#remaining <= 0) return;
        this.#remaining -= dt;
        if (this.#remaining < 0) this.#remaining = 0;
    }

    get onCooldown() {
        return this.#remaining > 0;
    }
}
