import { cast } from "./systems/skills.js";
import { movement } from "./config.js";

const MOVE_INTERVAL = movement.interval;

// Applies the player's movement and attack intent to the world.
// Returns { world, moveTimer } with a new world and the updated movement cooldown.
export const applyPlayerInput = (world, input, dt, moveTimer, characterId) => {
    const character = world.entities.find((e) => e.id === characterId);
    if (!character) return { world, moveTimer };

    let newWorld = world;
    let newTimer = Math.max(0, moveTimer - dt);

    let dx = 0;
    let dy = 0;
    if (input.moveUp?.down) dy -= 1;
    if (input.moveLeft?.down) dx -= 1;
    if (input.moveDown?.down) dy += 1;
    if (input.moveRight?.down) dx += 1;

    const moving = dx !== 0 || dy !== 0;
    if (moving && newTimer <= 0) {
        newWorld = {
            ...newWorld,
            entities: newWorld.entities.map((e) =>
                e.id === characterId
                    ? {
                          ...e,
                          position: {
                              x: e.position.x + dx,
                              y: e.position.y + dy,
                          },
                      }
                    : e,
            ),
        };
        newTimer = MOVE_INTERVAL;
    }

    if (input.attack?.justPressed && character.skills[0]) {
        const result = cast(newWorld, characterId, character.skills[0]);
        if (result) newWorld = result.world;
    }

    return { world: newWorld, moveTimer: newTimer };
};
