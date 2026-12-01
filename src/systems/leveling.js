import { clamp } from "../util/math.js";

export const makeLeveling = ({
    experience = 0,
    experiencePerLevel = 1000,
    minLevel = 1,
    maxLevel = 100,
} = {}) => ({ experience, experiencePerLevel, minLevel, maxLevel });

export const levelOf = (leveling) => {
    const { experience, experiencePerLevel, minLevel, maxLevel } = leveling;
    return clamp(
        Math.floor(minLevel + experience / experiencePerLevel),
        minLevel,
        maxLevel,
    );
};

export const gainExperience = (leveling, amount) => ({
    ...leveling,
    experience: leveling.experience + amount,
});
