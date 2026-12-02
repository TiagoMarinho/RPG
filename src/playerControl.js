import { cast } from "./systems/skills.js";
import { movement } from "./config.js";
import { isWalkable, isOccupied } from "./systems/map.js";
import { withEntities } from "./systems/spatial.js";

const MOVE_INTERVAL = movement.interval;

export const applyPlayerInput = (
    world,
    input,
    dt,
    moveAccumulator,
    characterId,
) => {
    const character = world.entities.find((e) => e.id === characterId);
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

    if (moving) {
        if (justMoved) acc = MOVE_INTERVAL;
        else acc += dt;

        let pos = { ...character.position };
        while (acc >= MOVE_INTERVAL) {
            acc -= MOVE_INTERVAL;
            const newX = pos.x + dx;
            const newY = pos.y + dy;
            if (
                !isWalkable(world.map, newX, newY) ||
                isOccupied(newWorld, newX, newY, characterId)
            )
                break;
            pos = { x: newX, y: newY };
            newWorld = withEntities(
                newWorld,
                newWorld.entities.map((e) =>
                    e.id === characterId ? { ...e, position: pos } : e,
                ),
            );
        }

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
