import { cast } from "./systems/skills.js";
import { resolveStat } from "./systems/stats.js";
import { isWalkable, isOccupied } from "./systems/map.js";
import { entityById, moveEntityInWorld } from "./systems/spatial.js";
import { STATS } from "./config.js";

const DIRECTIONS = {
    moveUp: { dx: 0, dy: -1 },
    moveLeft: { dx: -1, dy: 0 },
    moveDown: { dx: 0, dy: 1 },
    moveRight: { dx: 1, dy: 0 },
};

export const applyPlayerInput = (
    world,
    input,
    dt,
    moveAccumulator,
    characterId,
) => {
    const character = entityById(world.entities, characterId);
    if (!character) return { world, moveAccumulator };

    const { dx, dy, justMoved } = readDirection(input);
    const moving = dx !== 0 || dy !== 0;
    let newWorld = world;
    let acc = moveAccumulator;
    const interval = 1 / resolveStat(character.stats, STATS.moveSpeed);

    if (moving) {
        if (justMoved) acc = interval;
        else acc += dt;

        let pos = { ...character.position };
        while (acc >= interval) {
            acc -= interval;
            const newX = pos.x + dx;
            const newY = pos.y + dy;
            if (
                !isWalkable(world.map, newX, newY) ||
                isOccupied(newWorld, newX, newY, characterId)
            )
                break;
            pos = { x: newX, y: newY };
        }

        if (pos.x !== character.position.x || pos.y !== character.position.y)
            newWorld = moveEntityInWorld(newWorld, character, {
                ...character,
                position: pos,
            });
    } else {
        acc = Math.max(0, acc - dt * 2);
    }

    if (input.attack?.justPressed && character.skills[0]) {
        const result = cast(newWorld, characterId, character.skills[0]);
        if (result) newWorld = result.world;
    }

    return { world: newWorld, moveAccumulator: acc };
};

const readDirection = (input) => {
    let dx = 0;
    let dy = 0;
    let justMoved = false;
    for (const [action, delta] of Object.entries(DIRECTIONS)) {
        const state = input[action];
        if (!state?.down) continue;
        dx += delta.dx;
        dy += delta.dy;
        justMoved = justMoved || state.justPressed;
    }
    return { dx, dy, justMoved };
};
