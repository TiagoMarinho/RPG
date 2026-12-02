import { isWalkable, isOccupied } from "./map.js";
import { chebyshev } from "./distance.js";
import { isHostile } from "./faction.js";
import { relations } from "../config.js";

export const perceive = (entity, world, sightRange) => {
    let nearest = null;
    let nearestDist = sightRange;
    for (const e of world.entities) {
        if (e.id === entity.id) continue;
        if (!e.health) continue;
        if (!isHostile(relations, entity.faction, e.faction)) continue;
        const dist = chebyshev(entity.position, e.position);
        if (dist > sightRange) continue;
        if (dist <= nearestDist) {
            nearest = e;
            nearestDist = dist;
        }
    }
    return nearest;
};

export const stepToward = (from, to) => {
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);
    return { x: from.x + dx, y: from.y + dy };
};

const NEIGHBORS = [
    [0, -1],
    [-1, 0],
    [0, 1],
    [1, 0],
];

export const randomNeighbor = (entity, world) => {
    const options = NEIGHBORS.filter(([dx, dy]) => {
        const nx = entity.position.x + dx;
        const ny = entity.position.y + dy;
        return (
            isWalkable(world.map, nx, ny) &&
            !isOccupied(world, nx, ny, entity.id)
        );
    });
    if (options.length === 0) return null;
    const [dx, dy] = options[Math.floor(Math.random() * options.length)];
    return { x: entity.position.x + dx, y: entity.position.y + dy };
};

export const canAttack = (entity, target, range) =>
    chebyshev(entity.position, target.position) <= range;
