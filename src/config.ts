export const ANIM_CONFIG = {
    appear: { // появление
        duration: 0.2,
        yOffset: 35,
        startScale: 0.6
    },
    roll: { // докрутка
        minDuration: 0.3,
        maxDuration: 0.6,
        baseMultiplier: 0.3
    },
    accent: { // акцент при завершении докрутки (скейлбамп)
        scaleBump: 0.9,
        duration: 0.15
    },
    exit: { // уход вверх
        duration: 0.35,
        yOffset: -60
    }
};