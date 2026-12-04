export class Status {
    protected _nivel: number;
    protected _vidaMaxima: number;
    protected _vidaAtual: number;
    protected _xp: number;
    

    constructor() {
        this._nivel = 1;
        this._vidaMaxima = 100;
        this._vidaAtual = 100;
        this._xp = 0;
    }

    public get nivel(): number {
        return this._nivel;
    }
    public get vidaAtual(): number {
        return this._vidaAtual;
    }
    public get vidaMaxima(): number {
        return this._vidaMaxima;
    }
    public get xp(): number {
        return this._xp;
    }

    public set vidaAtual(vida: number) {
        this._vidaAtual = vida;
    }
    public set vidaMaxima(vida: number) {
        this._vidaMaxima = vida;
    }
    public set nivel(nivel: number) {   
        this._nivel = nivel;
    }
    public set xp(xp: number) {
        this._xp = xp
    }
}