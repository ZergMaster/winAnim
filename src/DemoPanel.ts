import { ANIM_CONFIG } from './config';

const PRESETS = [0.20, 5.00, 250.00, 1000.00];

type Slider = {
    label: string;
    min: number;
    max: number;
    step: number;
    get: () => number;
    set: (value: number) => void;
};

/**
 * DOM-панель поверх канваса: сумма, пресеты и живые ручки к ANIM_CONFIG.
 *
 * Смысл именно в ручках. Тайминги всплывашки — это не код, а настройка,
 * и подбирать её должен тот, кто отвечает за ощущение от игры, а не тот,
 * кто пересобирает проект. Панель — это тот же ANIM_CONFIG, только руками.
 */
export class DemoPanel {
    private onPlay: (amount: number) => void;
    private root: HTMLDivElement;
    private amountInput!: HTMLInputElement;
    private counter!: HTMLSpanElement;

    private sliders: Slider[] = [
        {
            label: 'appear', min: 0.05, max: 0.6, step: 0.05,
            get: () => ANIM_CONFIG.appear.duration,
            set: (v) => { ANIM_CONFIG.appear.duration = v; }
        },
        {
            label: 'roll min', min: 0.1, max: 1.5, step: 0.05,
            get: () => ANIM_CONFIG.roll.minDuration,
            set: (v) => { ANIM_CONFIG.roll.minDuration = v; }
        },
        {
            label: 'roll max', min: 0.1, max: 3.0, step: 0.05,
            get: () => ANIM_CONFIG.roll.maxDuration,
            set: (v) => { ANIM_CONFIG.roll.maxDuration = v; }
        },
        {
            label: 'accent', min: 0.5, max: 1.6, step: 0.05,
            get: () => ANIM_CONFIG.accent.scaleBump,
            set: (v) => { ANIM_CONFIG.accent.scaleBump = v; }
        },
        {
            label: 'exit', min: 0.1, max: 1.2, step: 0.05,
            get: () => ANIM_CONFIG.exit.duration,
            set: (v) => { ANIM_CONFIG.exit.duration = v; }
        }
    ];

    constructor(onPlay: (amount: number) => void) {
        this.onPlay = onPlay;

        this.root = document.createElement('div');
        this.root.className = 'demo-panel';

        this.root.appendChild(this.buildAmountRow());
        this.root.appendChild(this.buildPresets());
        this.root.appendChild(this.buildSliders());
        this.root.appendChild(this.buildFooter());

        document.body.appendChild(this.root);
    }

    /** Сумма, введённая в поле — её же берёт клик по канвасу. */
    public get amount() {
        const parsed = Number(this.amountInput.value);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }

    public setPoolSize(size: number) {
        this.counter.innerText = String(size);
    }

    private buildAmountRow() {
        const row = document.createElement('div');
        row.className = 'panel-row';

        this.amountInput = document.createElement('input');
        this.amountInput.type = 'number';
        this.amountInput.min = '0';
        this.amountInput.step = '0.01';
        this.amountInput.value = '5.00';
        this.amountInput.className = 'amount-input';
        this.amountInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.play();
        });

        const button = document.createElement('button');
        button.innerText = 'WIN';
        button.className = 'play-button';
        button.addEventListener('click', () => this.play());

        row.appendChild(this.amountInput);
        row.appendChild(button);
        return row;
    }

    private buildPresets() {
        const row = document.createElement('div');
        row.className = 'panel-row presets';

        for (const preset of PRESETS) {
            const chip = document.createElement('button');
            chip.innerText = `$${preset.toFixed(2)}`;
            chip.className = 'preset-chip';
            chip.addEventListener('click', () => {
                this.amountInput.value = preset.toFixed(2);
                this.play();
            });
            row.appendChild(chip);
        }

        return row;
    }

    private buildSliders() {
        const box = document.createElement('div');
        box.className = 'sliders';

        for (const slider of this.sliders) {
            const row = document.createElement('label');
            row.className = 'slider-row';

            const name = document.createElement('span');
            name.className = 'slider-label';
            name.innerText = slider.label;

            const value = document.createElement('span');
            value.className = 'slider-value';
            value.innerText = slider.get().toFixed(2);

            const input = document.createElement('input');
            input.type = 'range';
            input.min = String(slider.min);
            input.max = String(slider.max);
            input.step = String(slider.step);
            input.value = String(slider.get());
            input.addEventListener('input', () => {
                const parsed = Number(input.value);
                slider.set(parsed);
                value.innerText = parsed.toFixed(2);
            });

            row.appendChild(name);
            row.appendChild(input);
            row.appendChild(value);
            box.appendChild(row);
        }

        return box;
    }

    private buildFooter() {
        const footer = document.createElement('div');
        footer.className = 'panel-footer';

        this.counter = document.createElement('span');
        this.counter.innerText = '0';

        footer.appendChild(document.createTextNode('click the canvas to spawn · pooled instances: '));
        footer.appendChild(this.counter);
        return footer;
    }

    private play() {
        this.onPlay(this.amount);
    }
}
