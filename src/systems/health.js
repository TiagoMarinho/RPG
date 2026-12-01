export const makeHealth = (amount) => ({ amount });

export const addHealth = (health, amount) => ({
    ...health,
    amount: health.amount + amount,
});

export const removeHealth = (health, amount) => ({
    ...health,
    amount: Math.max(0, health.amount - amount),
});

export const isDead = (health) => health.amount <= 0;
