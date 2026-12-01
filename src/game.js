import { makeCharacter } from "./entities/character.js";
import { makeEnemy } from "./entities/enemy.js";
import { makeWorld, addEntity, updateWorld } from "./world.js";
import { applyPlayerInput } from "./playerControl.js";
import { buildGrid, renderToHtml } from "./render/renderer.js";
import { makeInputState, pressKey, releaseKey, endFrame } from "./input.js";

const GRID_WIDTH = 50;
const GRID_HEIGHT = 25;
const ENEMY_COUNT = 8;
const SPAWN_MIN = 3;
const SPAWN_MAX = 12;
const MS_PER_SECOND = 1000;

const CHARACTER_START = { x: 5, y: 5 };
const CHARACTER_STATS = { maxHealth: 100, maxMana: 50, damage: 10 };

export const createGame = () => {
    const character = makeCharacter({
        x: CHARACTER_START.x,
        y: CHARACTER_START.y,
        baseStats: CHARACTER_STATS,
    });

    let world = makeWorld();
    world = addEntity(world, character);
    for (let i = 0; i < ENEMY_COUNT; i++) {
        const enemy = makeEnemy({
            x: randInt(SPAWN_MIN, SPAWN_MAX),
            y: randInt(SPAWN_MIN, SPAWN_MAX),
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
            buildGrid(world, GRID_WIDTH, GRID_HEIGHT),
        );

        input = endFrame(input);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    return { getWorld: () => world };
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
