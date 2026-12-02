import { isWalkable, isOccupied } from "./map.js";
import { chebyshev } from "./distance.js";

export const perceive = (entity, world, sightRange) => {
    const player = world.entities.find((e) => e.kind === "character");
    if (!player || !player.health) return null;
    if (chebyshev(entity.position, player.position) > sightRange) return null;
    return player;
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
