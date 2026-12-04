import prompt from "prompt-sync";
import { Arma } from "./models/Arma.ts";
import { Personagem } from "./models/Personagem.ts";
import { ZumbiCritico } from "./models/ZumbiCritico.ts";
import { Combate, ResultadoTurno } from "./services/Combate.ts";
import { Zumbi } from "./models/Zumbi.ts";
import { Local } from "./models/locais/Local.ts";
import { Hospital } from "./models/locais/Hospital.ts";
import { Supermercado } from "./models/locais/Supermercado.ts";
import { Delegacia } from "./models/locais/Delegacia.ts";
import { Casa } from "./models/locais/Casa.ts";
import { Mapa } from "./utils/Mapa.ts";
import { Inventario } from "./models/Inventario.ts";

const teclado = prompt(); // variavel que permite a entrada de dados do usuario

console.clear(); // limpa a tela do console
console.log("===== Criando um novo personagem ====="); // mensagem informando que o processo de criação do personagem começou
console.log(); 
console.log("Você achou um bastão e equipou ele já! Cuide da sua durabilidade")
console.log();
let nome = teclado("Digite o nome do seu personagem: "); // solicita o nome do personagem ao usuário

let personagem: Personagem = new Personagem(nome); // Cria o personagem principal
personagem.trocaArma = new Arma("Bastão", 15000000, 12000000);
let zumbiCritico = new ZumbiCritico(); // cria o zumbi critico
let verificaEnvenenamento = false

let escolha = 0; // variável para armazenar a escolha do usuário no menu

function combate(personagem: Personagem, zumbi: Zumbi): boolean { // função que realiza o combate entre o personagem e o zumbi
    escolha = 0; // reseta a escolha do usuário para 0, assim o combate pode ser reiniciado

    while(zumbi.vida > 0 && personagem.status.vidaAtual > 0){
        console.clear();    
        console.log(`===== Combate =====`);
        console.table({
            Personagem: personagem.nome,
            VidaPersonagem: `${personagem.status.vidaAtual}/${personagem.status.vidaMaxima}`,
            ArmaEquipada: personagem.arma.nome,
            DurabilidadeArma: personagem.arma.durabilidadeAtual,
            ItensCura: personagem.inventario.curas,
            VidaZumbi: zumbi.vida}) // mostra a vida do personagem, o dano da arma, a arma equipada e a vida do inimigo    
        
        console.log("1. Atacar");
        console.log("2. Curar (+15 HP)");
        console.log("3. Pula rodada")
        console.log();
        escolha = +teclado("Escolha: ");
        console.log();

        let resultadoTurno: ResultadoTurno;
        
        switch (escolha) {
            case 1: // caso o usuário escolha atacar, a vida do inimigo é reduzida pelo dano da arma
                resultadoTurno = Combate.turnoAtaque(personagem, zumbi);
                console.log(`Você atacou com ${personagem.arma.nome} e causou ${resultadoTurno.danoCausado} de dano!`);
                if (resultadoTurno.zumbiCriticoAtivado) {
                    verificaEnvenenamento = true
                }
                break;

            case 2: // caso o usuário escolha curar, a vida do personagem é aumentada em 10
                try {
                    personagem.curarPersonagem() // faz a tentativa de curar o personagem
                    console.log(`Você se curou! Vida atual: ${personagem.status.vidaAtual}/${personagem.status.vidaMaxima}`);
                } catch (erro) {
                    console.log((erro as Error).message)
                }
                resultadoTurno = Combate.turnoNormal(personagem, zumbi);
                if (resultadoTurno.zumbiCriticoAtivado) {
                    verificaEnvenenamento = true
                }
                break;
            
            case 3: // caso o usuário escolha pular a rodada, a vida do personagem é reduzida pelo dano do inimigo
                console.log("Você pulou a rodada!");
                resultadoTurno = Combate.turnoNormal(personagem, zumbi);
                if (resultadoTurno.zumbiCriticoAtivado) {
                    verificaEnvenenamento = true
                }
                break;
            default: 
                    console.log("❌ Opção inválida!");
                    teclado("Pressione uma tecla para tentar novamente...");
                    continue;
            }

            if (resultadoTurno.armaQuebrou) {
            console.log(`Sua arma (${resultadoTurno.nomeArmaQuebrada}) quebrou! Você voltou a lutar com as Mãos.`);
            }

            if (!resultadoTurno.zumbiDerrotado) {
                if (resultadoTurno.zumbiCriticoAtivado) {
                    console.log(`GOLPE CRÍTICO! O zumbi causou ${resultadoTurno.danoSofrido} de dano em você!`);
                } else {
                    console.log(`O zumbi atacou e causou ${resultadoTurno.danoSofrido} de dano em você!`);
                }
            }

            console.log();
            teclado("Pressione uma tecla para continuar...");
        }

    console.clear();
    if (zumbi.vida <= 0) { // caso a vida do inimigo seja menor ou igual a 0, o usuário vence o combate
        console.log("Você venceu o combate!");
        personagem.uparPersonagem(zumbi.xp); // upar o personagem com o xp do zumbi
        zumbi.resetaVida(); // reseta a vida do inimigo para o valor inicial
        teclado("Pressione uma tecla para continuar...");
        return true;
    } else {
        console.log(`Sua jornada acaba aqui...`)
        teclado("Pressione uma tecla para continuar...");
        return false;
    }

}

function mapa() {
    console.clear();

    const todosLocais: Local[] = [
        new Hospital(2, 45, personagem),
        new Supermercado(4, 48, personagem),
        new Delegacia(6, 50, personagem),
        new Casa(2, 3, personagem),
        new Casa(5, 3, personagem),
    ];

    const locaisSorteados = Mapa.sortearLocais(todosLocais, 3);
    console.log(Mapa.gerarAscii(locaisSorteados));
    console.log();

    locaisSorteados.forEach((local, index) => {
        console.log(`${index + 1}. ${local.nome}`);
    });
    console.log("0. Voltar ao menu");
    console.log();

    const opcaoLocal = +teclado("Para onde deseja ir? ");
    if (opcaoLocal === 0) return;

    const localEscolhido = locaisSorteados[opcaoLocal - 1];
    if (!localEscolhido) {
        console.log("Local inválido!");
        teclado("Pressione qualquer tecla para continuar...");   
        return;
    }

    const resultado = localEscolhido.explorar();
    const registraLocal = localEscolhido
    console.clear();
    console.log(`===== Explorando: ${resultado.local} (${resultado.subArea.nome}) =====`);
    console.log(resultado.subArea.descricao);
    console.log();

    switch (resultado.tipo) {
        case "cura":
            personagem.status.vidaAtual = Math.min(
                personagem.status.vidaMaxima,
                personagem.status.vidaAtual + resultado.item.cura
            );
            console.log(`Você encontrou "${resultado.item.nome}" e recuperou ${resultado.item.cura} de vida! (Vida atual: ${personagem.status.vidaAtual}/${personagem.status.vidaMaxima})`);
            console.log()
            console.log("Após vasculhar um pouco mais, você pegou suprimentos e saiu")
            registraLocal.atualizaItensJogador();
            teclado("Pressione qualquer tecla para continuar...");   
            break;

        case "arma":
            console.log(`Você encontrou uma arma rara: ${resultado.arma.nome} (Dano: ${resultado.arma.dano} | Durabilidade: ${resultado.arma.durabilidade})!`);
            const equipar = teclado("Deseja equipar essa arma? (S / N): ").toUpperCase();
            if (equipar === "S") {
                personagem.trocaArma = new Arma(
                    resultado.arma.nome,
                    resultado.arma.dano,
                    resultado.arma.durabilidade
                );
                console.log(`${resultado.arma.nome} equipada!`);
            }
            console.log()
            console.log("Após vasculhar um pouco mais, você pegou suprimentos e saiu")
            registraLocal.atualizaItensJogador();
            teclado("Pressione qualquer tecla para continuar...");   
            break;

        case "combate":
            console.log(`Apareceram ${resultado.qtdZumbis} zumbi(s)! O combate começou!`);
            teclado("Pressione uma tecla para iniciar o combate...");
            for (let i = 0; i < resultado.qtdZumbis; i++) {
                console.log(`\n--- Enfrentando zumbi ${i + 1} de ${resultado.qtdZumbis} ---`);
                zumbiCritico.resetaVida();
                const venceu = combate(personagem, zumbiCritico);
                if (!venceu) {
                    escolha = 5;
                    return;
                }
            }
            console.log()
            console.log("Após vasculhar um pouco mais, você pegou suprimentos e saiu")
            registraLocal.atualizaItensJogador();
            teclado("Pressione qualquer tecla para continuar...");   
            break;
    }

    escolha = 0;
}

let dias = 1

while (escolha !== 7) { // loop principal do programa, que continua até o usuário escolher sair
    console.clear();
    if (personagem.status.vidaAtual == 0) {
        break
    }
    if (verificaEnvenenamento) {
        console.log("Você está envenenado, Cure-se!")
    }
    if (personagem.status.vidaAtual == personagem.status.vidaMaxima) {
        verificaEnvenenamento = false
    }
    if (personagem.inventario.comida == 1) {
        console.log()
        console.log("A comida está acabando. Melhor procurar mais.")
        console.log()
    } else if (personagem.inventario.comida == 0) {
        console.log("A comida acabou, sua jornada acaba aqui.")
        console.log()
        console.log(`Dias sobrevividos ${dias}`)
        console.log()
        teclado("Pressione qualquer tecla para continuar...");
        break;
    }
    console.log(`===== Abrigo | Dia ${dias} =====`); 
    console.log(); // da um espaço em branco no console
    console.log("1. Mostrar status do personagem");
    console.log("2. Mostrar recursos do personagem");
    console.log("3. Descansar e se Curar");
    console.log("4. Concertar Arma")
    console.log("5. Treinar Personagem")
    console.log("6. Mostrar Mapa");
    console.log("7. Sair")
    console.log();
    escolha = +teclado("Escolha: "); // solicita a escolha do usuário no menu

    switch (escolha) {

        case 1: // exibe o resumo do personagem criado
                console.clear();
                console.log()
                console.log("===== Status do Personagem =====");
                console.log();
                console.table({
                    Personagem: personagem.nome,
                    Nivel: personagem.status.nivel,
                    Vida: `${personagem.status.vidaAtual}/${personagem.status.vidaMaxima}`,
                    ArmaEquipada: personagem.arma.nome,
                    DurabilidadeArma: personagem.arma.durabilidadeAtual});
                console.log();
                personagem.verificaEnvenenamento(verificaEnvenenamento)
                teclado("Pressione qualquer tecla para continuar...");   
            break;

        case 2:
            console.clear();
            console.log()
            console.log("===== Recursos do Personagem =====");
            console.log();
            console.table({
                Comida: personagem.inventario.comida,
                Curas: personagem.inventario.curas,
                Reparos: personagem.inventario.reparos
            })
            console.log()
            personagem.verificaEnvenenamento(verificaEnvenenamento)
            teclado("Pressione qualquer tecla para continuar...");   
            break;

        case 3: 
            try{
                personagem.verificaEnvenenamento(verificaEnvenenamento)
                personagem.curarPersonagem()
                console.log()
                console.log(`Você se curou! ${personagem.status.vidaAtual}/${personagem.status.vidaMaxima}`)
                personagem.reduzComida()
                dias += 1
            } catch (erro) {
                console.log((erro as Error).message)
            }
            console.log()
            teclado("Pressione qualquer tecla para continuar...");   
            break;
        
        case 4:
            try{
                personagem.concertaArma()
                console.log()
                console.log("Você concertou sua arma!")
                console.table({
                    Nome: personagem.arma.nome,
                    Dano: personagem.arma.dano,
                    Durabilidade: personagem.arma.durabilidadeAtual
                })
                console.log()
                personagem.reduzComida()
                personagem.verificaEnvenenamento(verificaEnvenenamento)
                dias += 1
                teclado("Pressione qualquer tecla para continuar...");
            } catch(erro) {
                console.table({
                    Nome: personagem.arma.nome,
                    Dano: personagem.arma.dano,
                    Durabilidade: personagem.arma.durabilidadeAtual
                })
                console.log()
                console.log((erro as Error).message)
                console.log()
                teclado("Pressione qualquer tecla para continuar...");
            }
            break;

        case 5: 
            console.log()
            personagem.uparPersonagem(100 * personagem.status.nivel)
            console.log("Seu personagem ficou mais forte!")
            console.log()
            personagem.reduzComida()
            personagem.verificaEnvenenamento(verificaEnvenenamento)
            dias += 1
            teclado("Pressione qualquer tecla para continuar...");
            break;

        case 6:
            mapa() // mostra o mapa ao usuário
            personagem.verificaEnvenenamento(verificaEnvenenamento)
            dias += 1
            break;

        case 7: // sai do loop e encerra o programa
            console.clear();
            console.log("Saindo...");
            break;
    }
}