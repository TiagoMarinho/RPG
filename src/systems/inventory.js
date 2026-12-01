export const makeInventory = (maxSlots, maxStack) => ({
    slots: new Array(maxSlots).fill(null),
    maxStack,
});

// Returns { inventory, overflow } — overflow is quantity that didn't fit.
export const addItem = (inventory, item, quantity) => {
    if (!item || typeof quantity !== "number" || quantity <= 0)
        throw new Error("Invalid item or quantity");

    const maxStack = inventory.maxStack;
    let slots = [...inventory.slots];
    let remaining = quantity;

    while (remaining > 0) {
        if (item.isStackable) {
            const existingIndex = slots.findIndex(
                (s) => s && s.item.id === item.id && s.quantity < maxStack,
            );
            if (existingIndex !== -1) {
                const space = maxStack - slots[existingIndex].quantity;
                const add = Math.min(remaining, space);
                slots[existingIndex] = {
                    ...slots[existingIndex],
                    quantity: slots[existingIndex].quantity + add,
                };
                remaining -= add;
                continue;
            }
        }

        const emptyIndex = slots.findIndex((s) => s === null);
        if (emptyIndex === -1) break;

        if (item.isStackable) {
            const stackQuantity = Math.min(remaining, maxStack);
            slots[emptyIndex] = { item, quantity: stackQuantity };
            remaining -= stackQuantity;
        } else {
            slots[emptyIndex] = { item, quantity: 1 };
            remaining -= 1;
        }
    }

    return { inventory: { ...inventory, slots }, overflow: remaining };
};

export const removeItem = (inventory, index, quantity) => {
    const slot = inventory.slots[index];
    if (!slot || quantity <= 0) return null;

    const slots = [...inventory.slots];
    const removedQuantity = Math.min(quantity, slot.quantity);
    const removed = { item: slot.item, quantity: removedQuantity };

    if (slot.quantity > removedQuantity)
        slots[index] = { ...slot, quantity: slot.quantity - removedQuantity };
    else slots[index] = null;

    return { inventory: { ...inventory, slots }, removed };
};

export const countItem = (inventory, itemId) =>
    inventory.slots.reduce(
        (count, slot) =>
            slot && slot.item.id === itemId ? count + slot.quantity : count,
        0,
    );
