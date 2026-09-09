import type { Container } from 'pixi.js';
import { WinAmount } from './WinAmount';

/**
 * Пул всплывашек.
 *
 * В слоте выигрыш показывается на каждом спине, а иногда и по несколько раз
 * за спин (каскады, отдельные линии). Создавать под каждый Text новую текстуру
 * атласа шрифта и тут же выбрасывать её — самый простой способ поймать
 * фризы на GC там, где кадр и так занят катушками. Поэтому объекты живут в пуле:
 * отыгравшая всплывашка убирается со сцены и ждёт следующего выигрыша.
 */
export class WinAmountPool {
    private stage: Container;
    private free: WinAmount[] = [];
    private busy = new Set<WinAmount>();

    constructor(stage: Container) {
        this.stage = stage;
    }

    public play(amount: number, x: number, y: number) {
        const winAmount = this.free.pop() ?? new WinAmount();

        this.busy.add(winAmount);
        this.stage.addChild(winAmount);

        winAmount.playAnimation(amount, x, y, (finished) => this.release(finished));
    }

    /** Всего создано инстансов — то, что показывает счётчик в демо-панели. */
    public get size() {
        return this.free.length + this.busy.size;
    }

    public get active() {
        return this.busy.size;
    }

    private release(winAmount: WinAmount) {
        this.busy.delete(winAmount);
        this.stage.removeChild(winAmount);
        this.free.push(winAmount);
    }
}
