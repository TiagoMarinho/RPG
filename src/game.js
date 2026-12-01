import { makeCharacter } from "./entities/character.js";
import { makeEnemy } from "./entities/enemy.js";
import { makeWorld, addEntity, updateWorld } from "./world.js";
import { applyPlayerInput } from "./playerControl.js";
import { buildGrid, renderToHtml } from "./render/renderer.js";
import { makeInputState, pressKey, releaseKey, endFrame } from "./input.js";
import { grid, spawn, character as characterConfig } from "./config.js";

const MS_PER_SECOND = 1000;

export const createGame = () => {
    const character = makeCharacter({
        x: characterConfig.start.x,
        y: characterConfig.start.y,
        baseStats: characterConfig.stats,
    });

    let world = makeWorld();
    world = addEntity(world, character);
    for (let i = 0; i < spawn.enemyCount; i++) {
        const enemy = makeEnemy({
            x: randInt(spawn.min, spawn.max),
            y: randInt(spawn.min, spawn.max),
        });
        if (
            enemy.position.x === character.position.x &&
            enemy.position.y === character.position.y
        )
            continue;
        world = addEntity(world, enemy);
    }

    let input = makeInputState();
    let moveTimer = 0;
    let lastTime = 0;

    const onKey = (down) => (e) => {
        input = down ? pressKey(input, e.key) : releaseKey(input, e.key);
    };
    window.addEventListener("keydown", onKey(true));
    window.addEventListener("keyup", onKey(false));

    const loop = (time) => {
        const dt = lastTime ? (time - lastTime) / MS_PER_SECOND : 0;
        lastTime = time;

        const playerResult = applyPlayerInput(
            world,
            input,
            dt,
            moveTimer,
            character.id,
        );
        world = updateWorld(playerResult.world, dt);
        moveTimer = playerResult.moveTimer;

        document.body.innerHTML = renderToHtml(
            buildGrid(world, grid.width, grid.height),
        );

        input = endFrame(input);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    return { getWorld: () => world };
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
