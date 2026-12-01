import keybinds from "../data/keybinds.json" with { type: "json" };

class Action {
    name;
    down = false;
    justPressed = false;
    justReleased = false;

    constructor(name) {
        this.name = name;
    }

    press() {
        if (this.down) return;
        this.down = true;
        this.justPressed = true;
    }

    release() {
        if (!this.down) return;
        this.down = false;
        this.justReleased = true;
    }

    endFrame() {
        this.justPressed = false;
        this.justReleased = false;
    }
}

const actions = keybinds.map((binding) => new Action(binding.name));

const actionsByKey = new Map();
for (const binding of keybinds) {
    const action = actions.find((a) => a.name === binding.name);
    for (const key of binding.keys) actionsByKey.set(key, action);
}

const actionsByName = new Map(actions.map((a) => [a.name, a]));

export { actionsByKey, actionsByName };

export default class InputHandler {
    constructor() {
        this.actions = actions;
    }

    listen() {
        window.addEventListener("keydown", (e) => {
            const action = actionsByKey.get(e.key);
            if (!action) return;
            action.press();
        });

        window.addEventListener("keyup", (e) => {
            const action = actionsByKey.get(e.key);
            if (!action) return;
            action.release();
        });
    }

    endFrame() {
        for (const action of this.actions) action.endFrame();
    }
}
