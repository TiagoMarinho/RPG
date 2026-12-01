export default class World {
    entities = [];

    add(entity) {
        this.entities.push(entity);
    }

    remove(entity) {
        const index = this.entities.indexOf(entity);
        if (index === -1) return;
        this.entities.splice(index, 1);
    }

    entityAt(x, y) {
        return this.entities.find(
            (e) => e.position.x === x && e.position.y === y,
        );
    }

    nearestTo(x, y, maxDistance = Infinity) {
        let nearest = null;
        let nearestDist = maxDistance;

        for (const entity of this.entities) {
            const dx = entity.position.x - x;
            const dy = entity.position.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < nearestDist) {
                nearest = entity;
                nearestDist = dist;
            }
        }

        return nearest;
    }

    update(dt) {
        for (const entity of this.entities) {
            if (entity.update) entity.update(dt);
        }
    }
}
