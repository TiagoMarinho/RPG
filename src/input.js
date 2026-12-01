import keybinds from "./data/keybinds.json" with { type: "json" };

const actionsByKey = new Map();
for (const binding of keybinds)
    for (const key of binding.keys) actionsByKey.set(key, binding.name);

export const actionNames = [...new Set(keybinds.map((b) => b.name))];

// input state: { [actionName]: { down, justPressed } }
export const makeInputState = () =>
    Object.fromEntries(
        actionNames.map((name) => [name, { down: false, justPressed: false }]),
    );

export const pressKey = (input, key) => {
    const name = actionsByKey.get(key);
    if (!name || input[name].down) return input;
    return { ...input, [name]: { down: true, justPressed: true } };
};

export const releaseKey = (input, key) => {
    const name = actionsByKey.get(key);
    if (!name || !input[name].down) return input;
    return { ...input, [name]: { down: false, justPressed: false } };
};

// Clears one-shot flags at the end of a frame.
export const endFrame = (input) =>
    Object.fromEntries(
        Object.entries(input).map(([name, a]) => [
            name,
            { ...a, justPressed: false },
        ]),
    );
