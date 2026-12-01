import { clamp } from "../util/math.js";

export const makeLeveling = ({
    experience,
    experiencePerLevel,
    minLevel,
    maxLevel,
}) => ({
    experience,
    experiencePerLevel,
    minLevel,
    maxLevel,
});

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
