const MAX_SLOTS = 20;
const MAX_STACK = 99;

export const makeInventory = () => new Array(MAX_SLOTS).fill(null);

// Returns { inventory, overflow } — overflow is quantity that didn't fit.
export const addItem = (inventory, item, quantity) => {
    if (!item || typeof quantity !== "number" || quantity <= 0)
        throw new Error("Invalid item or quantity");

    let slots = [...inventory];
    let remaining = quantity;

    while (remaining > 0) {
        if (item.isStackable) {
            const existingIndex = slots.findIndex(
                (s) => s && s.item.id === item.id && s.quantity < MAX_STACK,
            );
            if (existingIndex !== -1) {
                const space = MAX_STACK - slots[existingIndex].quantity;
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
            const stackQuantity = Math.min(remaining, MAX_STACK);
            slots[emptyIndex] = { item, quantity: stackQuantity };
            remaining -= stackQuantity;
        } else {
            slots[emptyIndex] = { item, quantity: 1 };
            remaining -= 1;
        }
    }

    return { inventory: slots, overflow: remaining };
};

export const removeItem = (inventory, index, quantity) => {
    const slot = inventory[index];
    if (!slot || quantity <= 0) return null;

    const slots = [...inventory];
    const removedQuantity = Math.min(quantity, slot.quantity);
    const removed = { item: slot.item, quantity: removedQuantity };

    if (slot.quantity > removedQuantity)
        slots[index] = { ...slot, quantity: slot.quantity - removedQuantity };
    else slots[index] = null;

    return { inventory: slots, removed };
};

export const countItem = (inventory, itemId) =>
    inventory.reduce(
        (count, slot) =>
            slot && slot.item.id === itemId ? count + slot.quantity : count,
        0,
    );
