import { makeCharacter } from "./entities/character.js";
import { makeEnemy } from "./entities/enemy.js";
import { makeWorld, addEntity, updateWorld } from "./world.js";
import { makeMap, isOccupied } from "./systems/map.js";
import { applyPlayerInput } from "./playerControl.js";
import { buildGrid, renderToCanvas } from "./render/renderer.js";
import { makeInputState, pressKey, releaseKey, endFrame } from "./input.js";
import {
    spawn,
    character as characterConfig,
    camera,
    map as mapConfig,
} from "./config.js";

const MS_PER_SECOND = 1000;

export const createGame = () => {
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

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const cellSize = camera.cellSize;
    const fontSize = Math.floor(cellSize * 0.85);
    const font = `${fontSize}px "Courier New", monospace`;
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    document.body.appendChild(canvas);

    let input = makeInputState();
    let moveAccumulator = 0;
    let lastTime = 0;

    const onKey = (down) => (e) => {
        input = down ? pressKey(input, e.code) : releaseKey(input, e.code);
    };
    window.addEventListener("keydown", onKey(true));
    window.addEventListener("keyup", onKey(false));

    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = (time) => {
        const dt = lastTime
            ? Math.min((time - lastTime) / MS_PER_SECOND, 0.1)
            : 0;
        lastTime = time;

        const playerResult = applyPlayerInput(
            world,
            input,
            dt,
            moveAccumulator,
            character.id,
        );
        world = updateWorld(playerResult.world, dt);
        moveAccumulator = playerResult.moveAccumulator;

        const width = Math.ceil(window.innerWidth / cellSize);
        const height = Math.ceil(window.innerHeight / cellSize);
        const player = world.entities.find((e) => e.id === character.id);
        const originX = player.position.x - Math.floor(width / 2);
        const originY = player.position.y - Math.floor(height / 2);

        const grid = buildGrid(world, width, height, originX, originY);
        const offsetX = (window.innerWidth - width * cellSize) / 2;
        const offsetY = (window.innerHeight - height * cellSize) / 2;
        renderToCanvas(ctx, grid, cellSize, offsetX, offsetY);

        input = endFrame(input);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    return { getWorld: () => world };
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
