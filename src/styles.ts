import { TextStyle } from 'pixi.js';

export const TEXT_STYLES = {
    winAmount: new TextStyle({
        fontFamily: 'Arial',
        fontSize: 48,
        fontWeight: 'bold',
        fill: '#f8e643ff',
        align: 'center',
        dropShadow: {
            alpha: 0.8,
            blur: 2,
            color: '#f8c600ff',
            distance: 0,
        }
    })
};