import { Container, Text } from 'pixi.js';
import gsap from 'gsap';
import { ANIM_CONFIG } from './config';
import { TEXT_STYLES } from './styles';

export class WinAmount extends Container {
    private textObj: Text;
    private timeline: gsap.core.Timeline | null = null;

    constructor(x: number, y: number) {
        super();
        this.x = x;
        this.y = y;

        this.textObj = new Text({ text: '$0.00', style: TEXT_STYLES.winAmount });
        this.textObj.anchor.set(0.5);
        this.textObj.alpha = 0;
        
        this.addChild(this.textObj);
    }

    public playAnimation(targetAmount: number) {
        if (this.timeline) this.timeline.kill();

        this.timeline = gsap.timeline({
            onComplete: () => this.destroyComponent()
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

    private destroyComponent() {
        this.destroy({ children: true });
    }
}