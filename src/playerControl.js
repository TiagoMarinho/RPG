import { cast } from "./systems/skills.js";
import { resolveStat } from "./systems/stats.js";
import { isWalkable, isOccupied } from "./systems/map.js";
import { entityById, moveInIndex } from "./systems/spatial.js";

export const applyPlayerInput = (
    world,
    input,
    dt,
    moveAccumulator,
    characterId,
) => {
    const character = entityById(world.entities, characterId);
    if (!character) return { world, moveAccumulator };

    let dx = 0;
    let dy = 0;
    let justMoved = false;
    if (input.moveUp?.down) {
        dy -= 1;
        justMoved = justMoved || input.moveUp.justPressed;
    }
    if (input.moveLeft?.down) {
        dx -= 1;
        justMoved = justMoved || input.moveLeft.justPressed;
    }
    if (input.moveDown?.down) {
        dy += 1;
        justMoved = justMoved || input.moveDown.justPressed;
    }
    if (input.moveRight?.down) {
        dx += 1;
        justMoved = justMoved || input.moveRight.justPressed;
    }

    const moving = dx !== 0 || dy !== 0;
    let newWorld = world;
    let acc = moveAccumulator;
    const interval = 1 / resolveStat(character.stats, "moveSpeed");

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
            newWorld = moveCharacter(newWorld, character, pos);

        if (input.attack?.justPressed && character.skills[0]) {
            const result = cast(newWorld, characterId, character.skills[0]);
            if (result) newWorld = result.world;
        }
    } else {
        acc = Math.max(0, acc - dt * 2);

        if (input.attack?.justPressed && character.skills[0]) {
            const result = cast(world, characterId, character.skills[0]);
            if (result) newWorld = result.world;
        }
    }

    return { world: newWorld, moveAccumulator: acc };
};

const moveCharacter = (world, character, pos) => {
    const moved = { ...character, position: pos };
    const entities = world.entities.map((e) =>
        e.id === character.id ? moved : e,
    );
    const index = new Map(world.index);
    moveInIndex(index, moved, character.position);
    return { ...world, entities, index };
};
