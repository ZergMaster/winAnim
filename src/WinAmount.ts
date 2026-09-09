import { Container, Text } from 'pixi.js';
import gsap from 'gsap';
import { ANIM_CONFIG } from './config';
import { TEXT_STYLES } from './styles';

/**
 * Всплывающая сумма выигрыша.
 *
 * Инстанс переиспользуется: playAnimation() полностью задаёт начальное
 * состояние, поэтому один и тот же объект можно гонять сколько угодно раз.
 * Владелец (WinAmountPool) узнаёт об окончании через onFinished.
 */
export class WinAmount extends Container {
    private textObj: Text;
    private timeline: gsap.core.Timeline | null = null;
    private onFinished: ((winAmount: WinAmount) => void) | null = null;

    constructor() {
        super();

        this.textObj = new Text({ text: '$0.00', style: TEXT_STYLES.winAmount });
        this.textObj.anchor.set(0.5);
        this.textObj.alpha = 0;

        this.addChild(this.textObj);
    }

    public playAnimation(targetAmount: number, x: number, y: number, onFinished?: (winAmount: WinAmount) => void) {
        if (this.timeline) this.timeline.kill();

        this.x = x;
        this.y = y;
        this.onFinished = onFinished ?? null;

        this.timeline = gsap.timeline({
            onComplete: () => this.finish()
        });

        // 1. Появление (ANIM_CONFIG.appear)
        this.textObj.y = ANIM_CONFIG.appear.yOffset;
        this.textObj.scale.set(ANIM_CONFIG.appear.startScale);

        this.timeline.to(this.textObj, {
            y: 0,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: ANIM_CONFIG.appear.duration,
            ease: 'back.out(1.8)'
        }, 0);

        // 2. Докрутка (ANIM_CONFIG.roll)
        // Длительность по log10 суммы: $0.20 и $250.00 не должны крутиться одинаково,
        // но и разброс в 3 порядка нельзя переносить в тайминг один к одному.
        let rollDuration = Math.log10(targetAmount || 1) * ANIM_CONFIG.roll.baseMultiplier;
        rollDuration = Math.max(ANIM_CONFIG.roll.minDuration, Math.min(ANIM_CONFIG.roll.maxDuration, rollDuration));

        const proxy = { val: 0 };

        this.timeline.to(proxy, {
            val: targetAmount,
            duration: rollDuration,
            ease: 'power2.out',
            onUpdate: () => {
                this.textObj.text = `$${proxy.val.toFixed(2)}`;
            }
        }, 0);

        // 3. Акцент (ANIM_CONFIG.accent)
        this.timeline.to(this.textObj.scale, {
            x: ANIM_CONFIG.accent.scaleBump,
            y: ANIM_CONFIG.accent.scaleBump,
            duration: ANIM_CONFIG.accent.duration / 2,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut'
        }, rollDuration);

        // 4. Уход вверх (ANIM_CONFIG.exit)
        this.timeline.to(this.textObj, {
            y: ANIM_CONFIG.exit.yOffset,
            alpha: 0,
            duration: ANIM_CONFIG.exit.duration,
            ease: 'power1.in'
        }, rollDuration + ANIM_CONFIG.accent.duration);
    }

    /** Оборвать анимацию и сразу вернуть объект владельцу. */
    public stop() {
        if (this.timeline) this.timeline.kill();
        this.finish();
    }

    private finish() {
        this.timeline = null;
        this.textObj.alpha = 0;

        const onFinished = this.onFinished;
        this.onFinished = null;
        onFinished?.(this);
    }
}
