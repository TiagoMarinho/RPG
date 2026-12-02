import { makeCharacter } from "../entities/character.js";
import { makeEnemy } from "../entities/enemy.js";
import { makeWorld, addEntity } from "../world.js";
import { makeMap, isOccupied } from "./map.js";
import {
    spawn,
    character as characterConfig,
    map as mapConfig,
} from "../config.js";

export const createWorld = () => {
    const character = makeCharacter({
        x: characterConfig.start.x,
        y: characterConfig.start.y,
        baseStats: characterConfig.stats,
    });

    let world = makeWorld();
    world = { ...world, map: makeMap() };
    world = addEntity(world, character);

    for (let i = 0; i < spawn.enemyCount; i++) {
        const enemy = makeEnemy({
            x: randInt(1, mapConfig.width - 2),
            y: randInt(1, mapConfig.height - 2),
        });
        if (isOccupied(world.entities, enemy.position.x, enemy.position.y))
            continue;
        world = addEntity(world, enemy);
    }

    return { world, character };
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
