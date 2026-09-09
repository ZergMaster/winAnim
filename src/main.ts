import './style.css';
import { Application } from 'pixi.js';
import { WinAmountPool } from './WinAmountPool';
import { DemoPanel } from './DemoPanel';

(async () => {
    const app = new Application();
    await app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x000000,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
    });

    document.body.appendChild(app.canvas);

    const pool = new WinAmountPool(app.stage);
    let panel: DemoPanel;

    const play = (amount: number, x: number, y: number) => {
        pool.play(amount, x, y);
        panel.setPoolSize(pool.size);
    };

    // Кнопка WIN — всплывашка в центре, как в игре, где она привязана
    // к области катушек.
    panel = new DemoPanel((amount) => {
        play(amount, app.screen.width / 2, app.screen.height / 2);
    });

    // Клик по канвасу — выигрыш в точке клика: так видно, что компонент
    // не привязан к одной позиции на экране.
    app.canvas.addEventListener('click', (e) => {
        const rect = app.canvas.getBoundingClientRect();
        play(panel.amount, e.clientX - rect.left, e.clientY - rect.top - 20);
    });

    window.addEventListener('resize', () => {
        app.renderer.resize(window.innerWidth, window.innerHeight);
    });
})();
