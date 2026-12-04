export class Inventario{
    protected _curas: number;
    protected _reparos: number;
    protected _comida: number;
    
    constructor() {
        this._curas = 10000;
        this._reparos = 3;
        this._comida = 3;
    }

    public get curas(): number {
        return this._curas;
    }
    public get reparos(): number {
        return this._reparos;
    }
    public get comida(): number {
        return this._comida;
    }
    public set curas(numero: number) {
        this._curas = numero;
    }
    public set reparos(numero: number) {
        this._reparos = numero;
    }
    public set comida(numero: number) {
        this._comida = numero;
    }

}