import keybinds from "./data/keybinds.json" with { type: "json" };

const actionsByCode = new Map();
for (const binding of keybinds)
    for (const code of binding.keys) actionsByCode.set(code, binding.name);

export const actionNames = [...new Set(keybinds.map((b) => b.name))];

export const makeInputState = () =>
    Object.fromEntries(
        actionNames.map((name) => [name, { down: false, justPressed: false }]),
    );

export const pressKey = (input, code) => {
    const name = actionsByCode.get(code);
    if (!name || input[name].down) return input;
    return { ...input, [name]: { down: true, justPressed: true } };
};

export const releaseKey = (input, code) => {
    const name = actionsByCode.get(code);
    if (!name || !input[name].down) return input;
    return { ...input, [name]: { down: false, justPressed: false } };
};

export const endFrame = (input) =>
    Object.fromEntries(
        Object.entries(input).map(([name, a]) => [
            name,
            { ...a, justPressed: false },
        ]),
    );
