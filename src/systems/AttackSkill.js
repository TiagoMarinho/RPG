import Skill from "./Skill.js";
import { applyMitigation } from "./damage.js";

export default class AttackSkill extends Skill {
    constructor(config = {}) {
        super({
            name: "attack",
            manaCost: 5,
            cooldown: 0.5,
            range: 1,
            ...config,
        });
    }

    cast(caster, world) {
        const target = this.#findTarget(caster, world);
        if (!target) return null;

        const damage = applyMitigation(
            caster.stats.damage,
            target.stats?.defense ?? 0,
        );
        target.health.remove(damage);
        return { target, damage };
    }

    #findTarget(caster, world) {
        let nearest = null;
        let nearestDist = this.range;

        for (const entity of world.entities) {
            if (entity === caster) continue;
            if (!entity.health) continue;
            const dx = entity.position.x - caster.position.x;
            const dy = entity.position.y - caster.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= nearestDist) {
                nearest = entity;
                nearestDist = dist;
            }
        }

        return nearest;
    }
}
