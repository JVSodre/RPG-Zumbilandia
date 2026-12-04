import {Util} from "../utils/Util.ts"
import {Arma} from "./Arma.ts"
import {Inventario} from "./Inventario.ts"
import {Status} from "./Status.ts"

let maoPadrao: Arma = new Arma("Mão", 5, 100);


//TODO: Os atributos de 'Status' do jogador deve ser extraído para uma classe de Status e carregado aqui
//TODO: Adicionar uma Classe Inventário, que terá curas, reparos e relacionados.
//TODO: Quando o Personagem recebe um dano crítico de um zumbi deve ficar doente e a cada ação realizada continuará reduzindo vida, até que se cure 100%.


export class Personagem { // classe (nome de classe primeiro caractere maiusculo)

    // atributos
    private _nome: string;
    private _arma: Arma;
    private _status: Status;
    private _inventario: Inventario;
    protected _envenenado: boolean;

    constructor( // construto, função que é executada quando a classe é instanciada
        nome: string, // parâmetros do construtor, valores que precisam ser passados quando a classe é instanciada
    ) {
        this._nome = nome;
        this._arma = maoPadrao;
        this._inventario = new Inventario();
        this._status = new Status();
        this._envenenado = false;
    }


    public get nome(): string {
        return this._nome;
    }
    public get arma(): Arma {
        return this._arma;
    }
    public get inventario(): Inventario{
        return this._inventario
    }
    public get status(): Status{
        return this._status
    }

    public personagemEnvenenado(dano: number): void{
        this._status.vidaAtual -= dano
    }

    public verificaEnvenenamento(x: boolean): void{
        if (x == true) {
            this.personagemEnvenenado(5)
        }
    }

    
    public set trocaArma(arma: Arma) {
        this._arma = arma;
    }

    public curarPersonagem(): void{
        if (this._inventario.curas == 0) {
            throw new Error("Você não possui itens de cura.")
        }
        if (this._status.vidaAtual < this._status.vidaMaxima) {
            this._status.vidaAtual += 15
            this._inventario.curas -= 1
            if (this._status.vidaAtual > this._status.vidaMaxima) {
                this._status.vidaAtual = this._status.vidaMaxima
            }
        } else {
            throw new Error("Vida máxima!")
        }
    }

    public uparPersonagem(xpGanho: number): void{
        this._status.xp += xpGanho;
        const xpNecessaria = 100 * this._status.nivel;

        if (this._status.xp >= xpNecessaria) {
            this._status.xp -= xpNecessaria
            this._status.nivel += 1
            this._status.vidaMaxima += 25
            this._status.vidaAtual = this._status.vidaMaxima
        }
    }

    public restauraVida(): void {
        this._status.vidaAtual = this._status.vidaMaxima
    }

    public concertaArma(): void {
        if (this._inventario.reparos <= 0) {
            throw new Error("Você não tem itens de reparo");
        } else if(this._arma.durabilidadeAtual == this.arma.durabilidadeMaxima) {
            throw new Error("A arma não precisa de reparos");
        } else {
            this.arma.restaura();
            this._inventario.reparos -= 1;
        }
    }

    public reduzComida(): void {
        this._inventario.comida -=1
    }

    public atualizaCuras(numero: number): void{
        this._inventario.curas += numero
    } 

    public atualizaReparos(numero: number): void{
        this._inventario.reparos += numero
    } 

    public atualizaComidas(numero: number): void{
        this._inventario.comida += numero
    } 

}



