import './style.css';
import { Application } from 'pixi.js';
import { WinAmount } from './WinAmount';

(async () => {
    const app = new Application();
    await app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x000000,
    });

    document.body.appendChild(app.canvas);

    const presets = [0.20, 5.00, 250.00];
    let presetIndex = 0;

    app.canvas.addEventListener('click', (e) => {
        const rect = app.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top - 20;

        const amount = presets[presetIndex];
        presetIndex = (presetIndex + 1) % presets.length;

        const winAnim = new WinAmount(x, y);
        app.stage.addChild(winAnim);
        
        winAnim.playAnimation(amount);
    });

    const info = document.createElement('div');
    info.innerText = "Lets click some place";
    info.className = 'info-hint';
    document.body.appendChild(info);
})();