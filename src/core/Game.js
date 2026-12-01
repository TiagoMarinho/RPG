import Character from "../entities/Character.js";
import Enemy from "../entities/Enemy.js";
import { getRandomInt } from "../utilities/random.js";
import RenderEngine from "../engine/RenderEngine.js";
import Grid from "../engine/Grid.js";
import InputHandler, { actionsByName } from "../systems/InputHandler.js";
import World from "../world/World.js";

const GRID_WIDTH = 50;
const GRID_HEIGHT = 25;
const MOVE_INTERVAL = 0.15;
const ENEMY_COUNT = 8;
const SPAWN_MIN = 3;
const SPAWN_MAX = 12;

export default class Game {
    character;
    world;
    grid;
    renderer = new RenderEngine();
    inputHandler = new InputHandler();
    #moveTimer = 0;
    #lastTime = 0;

    constructor() {
        this.character = new Character();
        this.character.position = { x: 5, y: 5 };

        this.world = new World();
        this.world.add(this.character);
        this.#spawnEnemies();

        this.grid = new Grid(GRID_WIDTH, GRID_HEIGHT);
    }

    #spawnEnemies() {
        for (let i = 0; i < ENEMY_COUNT; i++) {
            const enemy = new Enemy();
            enemy.position = {
                x: getRandomInt(SPAWN_MIN, SPAWN_MAX),
                y: getRandomInt(SPAWN_MIN, SPAWN_MAX),
            };
            if (
                enemy.position.x === this.character.position.x &&
                enemy.position.y === this.character.position.y
            )
                continue;
            this.world.add(enemy);
        }
    }

    start() {
        this.inputHandler.listen();
        requestAnimationFrame((time) => this.#loop(time));
    }

    #loop(time) {
        const dt = this.#lastTime ? (time - this.#lastTime) / 1000 : 0;
        this.#lastTime = time;

        this.update(dt);
        this.render();
        this.inputHandler.endFrame();
        requestAnimationFrame((t) => this.#loop(t));
    }

    #direction() {
        const up = actionsByName.get("moveUp");
        const left = actionsByName.get("moveLeft");
        const down = actionsByName.get("moveDown");
        const right = actionsByName.get("moveRight");

        let dx = 0;
        let dy = 0;
        if (up.down) dy -= 1;
        if (left.down) dx -= 1;
        if (down.down) dy += 1;
        if (right.down) dx += 1;
        return { dx, dy };
    }

    update(dt) {
        this.#moveTimer -= dt;

        const { dx, dy } = this.#direction();
        const moving = dx !== 0 || dy !== 0;

        if (moving && this.#moveTimer <= 0) {
            this.character.position.x += dx;
            this.character.position.y += dy;
            this.#moveTimer = MOVE_INTERVAL;
        }

        if (actionsByName.get("attack").justPressed)
            this.character.tryUseSkill(0, this.world);

        this.world.update(dt);
        this.#removeDead();
    }

    #removeDead() {
        for (const entity of [...this.world.entities]) {
            if (entity.health?.isEmpty()) this.world.remove(entity);
        }
    }

    render() {
        this.grid.clear();
        for (const entity of this.world.entities)
            this.grid.set(
                entity.position.x,
                entity.position.y,
                entity.render(),
            );
        document.body.innerHTML = this.renderer.render(this.grid);
    }
}
