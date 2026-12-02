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
    const interval = 1 / resolveStat(character.stats, STATS.moveSpeed);

    // decay by default; movement overrides both the accumulator and position
    let accumulator = Math.max(0, moveAccumulator - dt * 2);
    let position = character.position;
    if (moving) {
        accumulator = justMoved ? interval : moveAccumulator + dt;
        while (accumulator >= interval) {
            accumulator -= interval;
            const x = position.x + dx;
            const y = position.y + dy;
            if (
                !isWalkable(world.map, x, y) ||
                isOccupied(newWorld, x, y, characterId)
            )
                break;
            position = { x, y };
        }
    }

    if (position !== character.position)
        newWorld = moveEntityInWorld(newWorld, character, {
            ...character,
            position,
        });

    if (input.attack?.justPressed && character.skills[0]) {
        const result = cast(newWorld, characterId, character.skills[0]);
        if (result) newWorld = result.world;
    }

    return { world: newWorld, moveAccumulator: accumulator };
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
