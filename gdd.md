# GDD — Poker Pocket

**Versão:** 0.1  
**Plataforma:** Browser mobile-first  
**Formato:** Jogo de poker casual com progressão narrativa, coleção e gestão leve  
**Direção visual:** Speakeasy / mafia noir / art déco / cassino antigo / detetive noir / Game Boy vintage

---

## 1. Visão geral

**Poker Pocket** é um jogo mobile-first de browser ambientado em uma cidade noir dos anos 1920–40, onde o jogador entra em clubes clandestinos, cassinos escondidos e mesas privadas para subir na hierarquia do submundo através de partidas rápidas de poker.

O jogo combina:

- Poker acessível em sessões curtas.
- Estética monocromática inspirada em Game Boy antigo.
- Clima de cassino clandestino, máfia, jazz, fumaça, neon fraco e art déco.
- Progressão por bairros, reputação, bankroll, desbloqueios visuais e rivais.
- Narrativa leve em formato de casos, contatos e favores.
- Interface tátil simples, com foco em telas verticais e uso com uma mão.

O jogador não é apenas “alguém jogando cartas”. Ele é um novato tentando conquistar espaço em uma cidade dominada por donos de clube, trapaceiros, informantes, policiais corruptos e chefes de mesa.

---

## 2. Fantasia do jogador

O jogador deve sentir que está:

- Entrando em mesas secretas cada vez mais perigosas.
- Apostando fichas em cassinos clandestinos.
- Construindo reputação no submundo.
- Enfrentando personagens memoráveis.
- Desbloqueando salões mais luxuosos e arriscados.
- Transformando uma pequena banca inicial em um império de cartas.
- Investigando pistas e aceitando convites para jogos privados.

A fantasia principal é:

> “Comecei em uma mesa barata nos fundos de um bar e agora sou conhecido nos cassinos secretos da cidade.”

---

## 3. Pilares de design

### 3.1 Mobile-first real

O jogo deve funcionar muito bem em telas pequenas, com botões grandes, leitura clara e partidas curtas.

Prioridades:

- Interface vertical.
- Poucos botões por decisão.
- Cartas grandes.
- Feedback imediato.
- Sessões de 1 a 5 minutos.
- Sem exigir precisão de mouse.
- Sem menus profundos.

---

### 3.2 Poker rápido, mas com tensão

As partidas devem ser rápidas, mas cada decisão precisa parecer importante.

O jogador deve entender:

- Quanto tem.
- Quanto pode perder.
- Qual é a aposta atual.
- Qual é sua mão.
- O que pode ganhar.
- Qual ação está disponível.

Mesmo com regras simplificadas, o jogo precisa preservar a sensação de blefe, risco e recompensa.

---

### 3.3 Progressão em camadas

O jogo deve ter mais de uma forma de progresso:

- **Bankroll:** dinheiro/fichas acumuladas.
- **Reputação:** nível social no submundo.
- **Bairros:** novas áreas da cidade.
- **Mesas:** stakes mais altos.
- **Rivais:** oponentes com estilo próprio.
- **Coleções:** cartas, baralhos, mesas, retratos, fichas e itens cosméticos.
- **Casos noir:** pequenas histórias que avançam com vitórias.
- **Permissões:** acesso a clubes secretos.

---

### 3.4 Estética Game Boy premium

A imagem de referência mostra uma direção clara: interface densa, retrô, com acabamento premium.

O jogo deve parecer:

- Monocromático esverdeado/amarelado.
- Pixel art detalhada.
- UI com molduras art déco.
- Personagens noir em retratos pequenos.
- Cartas legíveis.
- Texturas de dithering.
- Iluminação dramática.
- Casino antigo + painel de jogo portátil.

Não deve parecer “apenas pixel art simples”. Deve parecer uma tela de Game Boy que recebeu direção de arte de cassino noir.

---

## 4. Tom e ambientação

### 4.1 Mundo

A cidade é dividida em bairros, cada um com seu clima e tipo de mesa.

Exemplos:

1. **Beco do Trevo**
   - Área inicial.
   - Mesas baratas.
   - Bares, fundos de restaurante, jogos improvisados.
   - Oponentes amadores.

2. **Clube Fumaça Azul**
   - Speakeasy clássico.
   - Jazz, garçonetes, seguranças, apostas médias.
   - Primeiros rivais com personalidade forte.

3. **Distrito das Lanternas**
   - Área mais arriscada.
   - Mesas rápidas, apostas agressivas, personagens trapaceiros.
   - Introdução de eventos especiais.

4. **Cassino Monarch**
   - Luxo art déco.
   - Mesas caras.
   - Grandes chefes de mesa.
   - Desbloqueio de modos avançados.

5. **Cobertura Black Spade**
   - Endgame.
   - Jogos privados.
   - Altíssimas apostas.
   - Rivais lendários e desafios diários.

---

### 4.2 Tom narrativo

O texto deve ser curto, estiloso e funcional.

Exemplo de diálogo:

> “Boa mão, garoto. Mas nessa cidade, sorte também cobra juros.”

O jogo deve evitar textos longos. A narrativa aparece em:

- Balões de diálogo.
- Pequenos convites.
- Cartas de missão.
- Retratos de personagens.
- Manchetes de jornal.
- Recados anônimos.
- Descrições curtas de bairros.

---

## 5. Modos de jogo

### 5.1 Texas Hold’em

Modo principal de progressão.

Características:

- Mesa com 2 a 5 jogadores.
- Blinds automáticos.
- Rodadas rápidas.
- Botões principais: Fold, Call, Raise/Check.
- Ideal para campanha, rivais e torneios.

Uso no jogo:

- Progressão principal.
- Disputa contra personagens.
- Missões de reputação.
- Torneios de bairro.

---

### 5.2 Three Card Poker

Modo rápido e casual.

Características:

- Mão curta.
- Decisão simples: apostar ou desistir.
- Bom para sessões muito rápidas.
- Ótimo para farming leve de fichas.

Uso no jogo:

- Mini-mesas.
- Desafios diários.
- Eventos de cassino.
- Recuperação de bankroll após derrotas.

---

### 5.3 Caribbean Poker

Modo intermediário entre casual e estratégico.

Características:

- Jogo contra dealer.
- Apostas progressivas.
- Mãos de 5 cartas.
- Mais teatral, com sensação de cassino clássico.

Uso no jogo:

- Salões premium.
- Desbloqueio após progresso inicial.
- Missões de alto risco.
- Mesas temáticas.

---

## 6. Loop principal

### 6.1 Loop de sessão curta

1. Jogador entra no jogo.
2. Escolhe bairro ou missão recomendada.
3. Seleciona mesa.
4. Joga uma partida curta.
5. Ganha ou perde fichas.
6. Recebe reputação, progresso de missão ou item.
7. Volta ao mapa/menu.
8. Decide jogar mais uma mão, trocar de mesa ou coletar recompensa.

---

### 6.2 Loop de progressão

1. Ganhar fichas em mesas iniciais.
2. Completar objetivos simples.
3. Aumentar reputação.
4. Desbloquear nova mesa ou bairro.
5. Enfrentar rival.
6. Ganhar acesso a stakes maiores.
7. Obter cosméticos e cartas colecionáveis.
8. Avançar na história noir.
9. Repetir com risco e recompensa maiores.

---

## 7. Sistema de progressão

### 7.1 Bankroll

O bankroll é o dinheiro principal do jogador.

Ele serve para:

- Entrar em mesas.
- Pagar blinds/antes.
- Participar de torneios.
- Acessar mesas privadas.
- Comprar cosméticos simples.
- Assumir riscos maiores.

O jogador sempre deve ter uma forma de continuar jogando, mesmo após perder muito.

Mecanismos de proteção:

- Mesa gratuita diária.
- Bônus de retorno.
- Mesas de baixo risco sempre disponíveis.
- Three Card Poker como modo de recuperação.
- Recompensa diária pequena.
- Possibilidade de aceitar “favores” narrativos para ganhar fichas com condições.

---

### 7.2 Reputação

A reputação representa o respeito do jogador na cidade.

Ganha reputação ao:

- Vencer mãos importantes.
- Eliminar rivais.
- Completar missões.
- Ganhar torneios.
- Fazer sequências de vitórias.
- Jogar em mesas mais difíceis.

A reputação desbloqueia:

- Novos bairros.
- Mesas privadas.
- Retratos de personagens.
- Diálogos.
- Novos dealers.
- Eventos especiais.
- Torneios semanais.

A reputação não deve cair facilmente. Ela é uma progressão de longo prazo.

---

### 7.3 Níveis de reputação

| Nível | Título | Desbloqueio |
|---|---|---|
| 1 | Novato do Beco | Mesa inicial e Three Card Poker |
| 2 | Apostador de Fundo | Segundo salão e missões simples |
| 3 | Rosto Conhecido | Rivais de bairro |
| 4 | Mão Fria | Caribbean Poker |
| 5 | Cliente VIP | Mesas médias |
| 6 | Nome na Lista | Eventos limitados |
| 7 | Tubarão de Mesa | Torneios de bairro |
| 8 | Sombra do Cassino | Mesas privadas |
| 9 | Lenda Clandestina | Chefes de mesa |
| 10 | Rei do Bolso | Endgame e desafios lendários |

---

### 7.4 Bairros como capítulos

Cada bairro funciona como um capítulo visual e mecânico.

Cada bairro contém:

- 3 a 5 mesas.
- 1 rival principal.
- 2 a 4 missões locais.
- 1 item cosmético exclusivo.
- 1 desafio especial.
- 1 cena curta de fechamento.

Exemplo de progressão por bairro:

#### Beco do Trevo

Objetivo: aprender a jogar e montar banca.

- Mesa 1: apostas mínimas.
- Mesa 2: introduz oponentes mais agressivos.
- Missão: vencer 3 mãos com par ou melhor.
- Rival: “Vinny Dois Dedos”.
- Desbloqueio: Clube Fumaça Azul.

#### Clube Fumaça Azul

Objetivo: provar que não é apenas sorte.

- Mesas com blinds maiores.
- Introdução de Three Card Poker com bônus.
- Missão: vencer uma mão após dar call em aposta alta.
- Rival: “Marlene Fumaça”.
- Desbloqueio: Caribbean Poker.

#### Distrito das Lanternas

Objetivo: lidar com trapaças, blefes e pressão.

- Oponentes mais agressivos.
- Eventos de mesa aleatórios.
- Missões de risco.
- Rival: “O Padre de Copas”.
- Desbloqueio: Cassino Monarch.

---

## 8. Missões e objetivos

As missões devem dar direção ao jogador sem quebrar a liberdade de jogar.

Tipos de missão:

### 8.1 Missões de mão

- Vença com um par.
- Vença com flush.
- Complete uma sequência.
- Ganhe uma mão com carta alta.
- Vença após começar com mão fraca.

### 8.2 Missões de comportamento

- Dê fold 3 vezes em mãos ruins.
- Faça raise em uma mão vencedora.
- Ganhe sem chegar ao showdown.
- Sobreviva a 10 mãos.
- Saia da mesa com lucro.

### 8.3 Missões narrativas

- Ganhe a confiança do bartender.
- Pague uma dívida antiga.
- Derrote um rival em uma mesa privada.
- Recupere uma ficha roubada.
- Descubra quem marcou seu baralho.

### 8.4 Missões diárias

- Jogue 5 mãos.
- Ganhe 250 fichas.
- Vença em qualquer modo.
- Complete uma mão especial.
- Visite uma mesa de bairro específico.

---

## 9. Rivais

Rivais são personagens com retratos, falas e padrões de jogo.

Eles dão personalidade à progressão.

### 9.1 Estrutura de rival

Cada rival possui:

- Nome.
- Retrato pixel art.
- Frase de entrada.
- Estilo de jogo.
- Mesa própria.
- Recompensa exclusiva.
- Pequena história.
- Condição de desbloqueio.

---

### 9.2 Exemplos de rivais

#### Vinny Dois Dedos

- Bairro: Beco do Trevo.
- Estilo: cauteloso, paga pouco, raramente blefa.
- Frase: “Aqui ninguém fica rico. Só menos quebrado.”
- Recompensa: ficha cosmética “Trevo Rachado”.

#### Marlene Fumaça

- Bairro: Clube Fumaça Azul.
- Estilo: blefa com frequência média.
- Frase: “Quer ler minha mão? Primeiro aprende a ler o salão.”
- Recompensa: verso de carta “Cigarro Azul”.

#### Padre de Copas

- Bairro: Distrito das Lanternas.
- Estilo: agressivo, raises altos.
- Frase: “Confesse seus pecados. Eu confesso seus tells.”
- Recompensa: moldura de perfil “Vitral Escuro”.

#### Augustus Black

- Bairro: Cassino Monarch.
- Estilo: equilibrado, difícil de prever.
- Frase: “No meu cassino, sorte entra de smoking e sai devendo.”
- Recompensa: mesa visual “Monarch”.

---

## 10. Economia

### 10.1 Moedas

#### Fichas

Moeda principal.

Usos:

- Entrar em mesas.
- Apostar.
- Participar de torneios.
- Comprar cosméticos comuns.

#### Reputação

Moeda de progressão.

Usos:

- Desbloquear bairros.
- Liberar rivais.
- Acessar mesas privadas.

#### Marcas VIP

Moeda rara, não obrigatória.

Usos:

- Comprar cosméticos premium.
- Entrar em eventos especiais.
- Desbloquear variações visuais.

Marcas VIP devem ser obtidas principalmente por eventos e conquistas, não apenas monetização.

---

### 10.2 Controle de inflação

Para evitar que o jogador acumule fichas sem propósito:

- Mesas mais altas exigem buy-in.
- Torneios cobram entrada.
- Cosméticos caros servem como objetivos.
- Eventos temporários têm taxas.
- Apostas maiores oferecem mais reputação, mas também mais risco.

---

## 11. Desbloqueios

### 11.1 Cosméticos

Itens possíveis:

- Versos de cartas.
- Faces alternativas de cartas.
- Fichas.
- Molduras de UI.
- Avatares.
- Retratos noir.
- Mesas.
- Fundos de cassino.
- Animações de vitória.
- Skins de dealer.

Cosméticos não devem alterar a vantagem competitiva.

---

### 11.2 Coleção de cartas

O jogador pode colecionar cartas especiais com arte noir.

Exemplos:

- Ás de Espadas “Black Spade”.
- Rei de Ouros “O Banqueiro”.
- Dama de Copas “Marlene”.
- Valete de Paus “O Informante”.

A coleção pode ser preenchida por:

- Vitórias contra rivais.
- Eventos.
- Torneios.
- Conquistas.
- Baús de reputação.

---

## 12. Estrutura de telas

### 12.1 Menu principal

Inspirado na imagem de referência.

Elementos:

- Logo central “Poker Pocket”.
- Silhueta noir.
- Lista de modos.
- Botão grande para continuar.
- Fundo de cidade art déco.
- Carro antigo ou entrada de cassino.
- Moldura ornamental.

Ações principais:

- Continuar.
- Mapa da Cidade.
- Jogar Rápido.
- Coleção.
- Loja.
- Opções.

---

### 12.2 Tela de gameplay

Elementos obrigatórios:

- Pot em destaque.
- Blinds/ante.
- Fichas do jogador.
- Cartas da mesa.
- Cartas do jogador.
- Retratos dos oponentes.
- Botões de ação.
- Caixa de diálogo.
- Indicador de dealer.
- Feedback visual de turno.

Prioridade mobile:

- Cartas do jogador na parte inferior.
- Botões grandes no rodapé.
- Informações de pot e fichas no topo.
- Mesa central com poucos elementos.
- Retratos compactos.

---

### 12.3 Tela de bairro

Funciona como mapa de progressão.

Elementos:

- Ilustração do bairro.
- Mesas disponíveis.
- Rival local.
- Progresso de missões.
- Recompensas pendentes.
- Nível recomendado.
- Stakes de cada mesa.

---

### 12.4 Tela de coleção

Elementos:

- Álbum de cartas.
- Cosméticos desbloqueados.
- Conjuntos por bairro.
- Itens secretos.
- Filtros simples.

---

## 13. UX mobile

### 13.1 Controles

Os botões principais devem ser:

- Grandes.
- Claros.
- Sempre na zona inferior.
- Com estados visuais fortes: normal, pressionado, desabilitado.
- Acompanhados de valor quando necessário.

Exemplo:

- Fold
- Check
- Call 20
- Raise 60
- Play
- Bet 5

---

### 13.2 Feedback

O jogo deve comunicar tudo com clareza:

- Carta revelada com pequeno flash.
- Vitória com shake leve e som de fichas.
- Derrota com escurecimento breve.
- Raise com destaque no valor.
- Turno do jogador com moldura piscante.
- Rival falando antes de jogada importante.
- Pot aumentando com animação de fichas.

---

### 13.3 Acessibilidade

Recomendações:

- Alto contraste.
- Cartas com símbolos grandes.
- Texto curto e legível.
- Modo sem tremor de tela.
- Modo de animação reduzida.
- Diferenciação por símbolos, não apenas cor.
- Fonte pixelada, mas legível.

---

## 14. Direção de arte

### 14.1 Paleta

A imagem usa uma paleta limitada, próxima de Game Boy.

Sugestão:

- Verde escuro quase preto: fundo.
- Verde médio: sombras e painéis.
- Verde oliva: detalhes.
- Amarelo pálido: texto e cartas.
- Verde neon suave: highlights.
- Preto esverdeado: contorno.

A paleta deve variar por bairro com pequenas mudanças, sem abandonar o look monocromático.

Exemplo:

- Beco: verde musgo.
- Clube Fumaça Azul: verde azulado.
- Lanternas: amarelo queimado.
- Monarch: dourado pálido.
- Black Spade: verde quase preto com brilho frio.

---

### 14.2 UI

Características:

- Molduras art déco.
- Cantos ornamentados.
- Linhas duplas.
- Placas com sombra.
- Texturas de dithering.
- Ícones de naipes como decoração.
- Botões com borda grossa.
- Caixas de diálogo com retrato.

---

### 14.3 Personagens

Estilo:

- Retratos pequenos.
- Silhuetas fortes.
- Chapéus, ternos, suspensórios, vestidos, luvas.
- Expressões marcantes.
- Iluminação lateral.
- Poucos frames de animação.

Personagens devem parecer saídos de um filme noir, mas adaptados para pixel art.

---

## 15. Áudio

### 15.1 Música

Direção:

- Jazz lento.
- Contrabaixo abafado.
- Piano curto.
- Saxofone distante.
- Vinil com ruído.
- Loops curtos para browser.

Cada bairro pode ter variação de tema.

---

### 15.2 Efeitos sonoros

Efeitos importantes:

- Fichas caindo.
- Carta virando.
- Botão pressionado.
- Porta de speakeasy abrindo.
- Murmúrio de cassino.
- Pequeno stinger de vitória.
- Som seco de derrota.
- Máquina registradora para recompensa.

---

## 16. Progressão detalhada

### 16.1 Primeira sessão ideal

Objetivo da primeira sessão: ensinar, recompensar e mostrar promessa de progressão.

Fluxo:

1. Tela inicial com logo.
2. Botão “Entrar no Beco”.
3. Tutorial curto de Three Card Poker ou Texas simplificado.
4. Primeira vitória quase garantida.
5. Recompensa de fichas.
6. Apresentação de Vinny Dois Dedos.
7. Missão: vencer 3 mãos no Beco.
8. Desbloqueio de coleção.
9. Teaser do Clube Fumaça Azul.

Duração desejada: 4 a 7 minutos.

---

### 16.2 Primeira hora

Durante a primeira hora, o jogador deve:

- Entender os botões.
- Ganhar e perder fichas.
- Completar missões.
- Subir ao menos 2 níveis de reputação.
- Desbloquear um cosmético.
- Conhecer o primeiro rival.
- Ver um bairro bloqueado.
- Ter vontade de voltar para ganhar acesso ao próximo clube.

---

### 16.3 Progressão de médio prazo

Após alguns dias, o jogador deve buscar:

- Desbloquear novos bairros.
- Vencer rivais.
- Montar coleção de cartas.
- Entrar em torneios.
- Aumentar bankroll.
- Comprar skins.
- Completar desafios diários.
- Experimentar modos diferentes.

---

### 16.4 Endgame

O endgame deve oferecer:

- Mesas de alto risco.
- Torneios semanais.
- Rivais lendários.
- Eventos temporários.
- Coleções raras.
- Rankings opcionais.
- Desafios com modificadores.
- Objetivos de prestígio.

Exemplos de modificadores:

- Blinds dobram a cada 3 mãos.
- Sem fold durante a primeira rodada.
- Dealer agressivo.
- Pot bônus em flush.
- Mesa escura: algumas informações aparecem com atraso.
- Rival com comportamento extremo.

---

## 17. Eventos especiais

### 17.1 Noite do Jazz

- Evento diário ou semanal.
- Recompensas de reputação aumentadas.
- Tema visual com palco e músicos.
- Missões ligadas a sequências de vitórias.

### 17.2 Mesa Marcada

- Evento narrativo.
- Suspeita de baralho manipulado.
- Jogador precisa vencer condições específicas.
- Recompensa: verso de carta raro.

### 17.3 Torneio Black Spade

- Evento de alto risco.
- Entrada cara.
- Recompensas cosméticas exclusivas.
- Ranking opcional.

### 17.4 Batida Policial

- Evento surpresa.
- Jogador precisa sair da mesa com lucro antes do tempo acabar.
- Estética de sirenes em pixel art.
- Recompensa por fuga perfeita.

---

## 18. Monetização ética

Como é um jogo de poker casual, a monetização precisa ser cuidadosa para não parecer pay-to-win.

Permitido:

- Cosméticos.
- Passe de temporada visual.
- Skins de mesa.
- Avatares.
- Pacotes de cartas colecionáveis cosméticas.
- Efeitos de vitória.
- Música alternativa.

Evitar:

- Venda agressiva de vantagem.
- Comprar vitórias.
- Manipulação de odds.
- Pressão excessiva após derrota.
- Paywall em mecânicas essenciais.

Se houver compra de fichas, ela deve ser opcional e cercada de limites, transparência e alternativas gratuitas.

---

## 19. Regras de balanceamento

### 19.1 Stakes

Cada mesa tem:

- Buy-in mínimo.
- Blind/ante.
- Recompensa média.
- Risco.
- Reputação por vitória.
- Requisito de acesso.

Exemplo:

| Mesa | Buy-in | Blind/Ante | Reputação sugerida | Risco |
|---|---:|---:|---:|---|
| Fundo do Bar | 100 | 5 / 10 | 1 | Baixo |
| Mesa do Vinny | 250 | 10 / 20 | 2 | Baixo-médio |
| Fumaça Azul | 500 | 25 / 50 | 4 | Médio |
| Lanternas | 1.000 | 50 / 100 | 6 | Alto |
| Monarch VIP | 5.000 | 250 / 500 | 8 | Muito alto |

---

### 19.2 Recompensas

Recompensas devem seguir três princípios:

1. Sempre dar algum progresso.
2. Recompensar risco maior.
3. Evitar que uma derrota destrua totalmente a sessão.

Recompensas possíveis:

- Fichas.
- Reputação.
- Cosmético.
- Progresso de missão.
- Carta de coleção.
- Convite para mesa privada.
- Fragmento de caso noir.

---

## 20. IA dos oponentes

### 20.1 Arquétipos

#### Cauteloso

- Poucos raises.
- Dá fold com frequência.
- Bom para início.

#### Agressivo

- Aposta alto.
- Pressiona jogador.
- Pode blefar.

#### Calculista

- Joga de forma equilibrada.
- Difícil de prever.

#### Trapaceiro

- Faz jogadas estranhas.
- Pode estar ligado a eventos narrativos.
- Não deve quebrar a justiça do jogo.

#### Dealer teatral

- Mais usado em modos contra a casa.
- Reage às mãos do jogador.
- Aumenta imersão.

---

### 20.2 Transparência

Mesmo com personagens fortes, o jogo deve parecer justo.

Evitar:

- IA que “sempre sabe” a mão do jogador.
- Sequências forçadas de derrota.
- Odds ocultas injustas.
- Mudanças de regra sem explicação.

---

## 21. Tutorial

O tutorial deve ser contextual, não uma aula longa.

Exemplo:

- Primeira vez vendo os botões: explicar Fold, Call, Raise.
- Primeira mão forte: destacar “boa chance”.
- Primeira derrota: explicar que fold também é estratégia.
- Primeiro unlock: explicar reputação.
- Primeira mesa bloqueada: explicar requisito.

Texto curto:

> “Você pode pagar para continuar na mão ou desistir e guardar suas fichas.”

---

## 22. Métricas de sucesso

Métricas importantes:

- Conclusão do tutorial.
- Segunda partida jogada.
- Retenção D1.
- Tempo médio de sessão.
- Fichas ganhas/perdidas por sessão.
- Taxa de desbloqueio do segundo bairro.
- Uso dos modos alternativos.
- Compra ou equipagem de cosméticos.
- Conclusão de missões diárias.
- Retorno após derrota grande.

---

## 23. MVP

### 23.1 Escopo mínimo

O MVP deve conter:

- Menu principal.
- Um bairro inicial.
- Texas Hold’em simplificado.
- Three Card Poker.
- Sistema de fichas.
- Sistema de reputação simples.
- 3 mesas.
- 1 rival.
- 5 missões.
- 5 cosméticos.
- Tela de coleção básica.
- Tutorial curto.
- UI mobile-first.
- Estilo visual próximo da referência.

---

### 23.2 Fora do MVP

Deixar para depois:

- Multiplayer real-time.
- Rankings complexos.
- Grande campanha narrativa.
- Muitos bairros.
- Loja premium completa.
- Eventos sazonais.
- IA avançada demais.
- Customização profunda.

---

## 24. Roadmap sugerido

### Fase 1 — Protótipo jogável

- Gameplay de uma mão.
- Botões funcionais.
- Sistema de pot.
- Resultado de mão.
- Layout mobile.
- Placeholder visual inspirado em Game Boy.

### Fase 2 — Vertical slice

- Visual final de uma mesa.
- Menu principal.
- Um rival.
- Missões básicas.
- Reputação.
- Recompensas.
- Sons principais.

### Fase 3 — MVP

- Bairro inicial completo.
- 3 mesas.
- 2 modos de jogo.
- Coleção inicial.
- Tutorial.
- Persistência local.
- Balanceamento inicial.

### Fase 4 — Soft launch

- Eventos diários.
- Mais rivais.
- Ajuste de economia.
- Métricas.
- Testes de retenção.
- Melhorias de UX.

### Fase 5 — Expansão

- Novos bairros.
- Caribbean Poker.
- Torneios.
- Cosméticos premium.
- Desafios semanais.
- Narrativa expandida.

---

## 25. Diretrizes de implementação browser

### 25.1 Requisitos técnicos

- Carregamento rápido.
- Assets leves.
- Funcionar bem em 360px de largura.
- Salvar progresso localmente no início.
- Preparar arquitetura para cloud save no futuro.
- Suporte a PWA desejável.
- Orientação vertical como padrão.
- Evitar dependência de downloads grandes.

---

### 25.2 Persistência inicial

Salvar:

- Fichas.
- Reputação.
- Bairro atual.
- Mesas desbloqueadas.
- Missões.
- Cosméticos.
- Configurações.
- Progresso de tutorial.

---

## 26. Riscos de design

### 26.1 Poker parecer lento

Mitigação:

- Animações rápidas.
- Mãos curtas.
- Botão “próxima mão”.
- Modo Three Card para sessões rápidas.

### 26.2 Jogador quebrar cedo

Mitigação:

- Bônus diário.
- Mesa gratuita.
- Missões que dão fichas.
- Limite de risco em mesas iniciais.

### 26.3 Visual bonito, mas ilegível

Mitigação:

- Testar em telas pequenas.
- Cartas grandes.
- Poucos elementos no gameplay.
- Contraste forte.
- Fontes pixeladas apenas onde forem legíveis.

### 26.4 Progressão depender só de grind

Mitigação:

- Rivais.
- Histórias curtas.
- Cosméticos frequentes.
- Metas por bairro.
- Eventos com variedade.

---

## 27. Referência direta da imagem

A imagem de referência sugere uma boa direção para:

- Topo com logo grande e ornamentos.
- Múltiplas telas como board de UI.
- Menu com botões empilhados.
- Mesa central com pot, blinds e retratos.
- Modo Three Card com dealer grande.
- Modo Caribbean com mão do jogador em destaque.
- Caixa de diálogo com personagem.
- Componentes isolados: botões, cartas, fichas, HUD box, dealer marker.
- Bordas art déco e uso de naipes como decoração.
- Paleta monocromática de Game Boy.

A adaptação para o jogo final deve priorizar a versão mobile vertical, usando a imagem como guia de estilo e componentes, não como layout fixo horizontal.

---

## 28. Resumo da experiência

**Poker Pocket** deve ser um jogo de poker mobile browser com alma de cassino clandestino noir e aparência de Game Boy premium. O jogador começa pequeno, ganha fichas, sobe sua reputação, desbloqueia bairros, derrota rivais e coleciona itens visuais enquanto participa de mesas cada vez mais arriscadas.

O senso de progressão vem da combinação entre:

- Risco crescente.
- Novos bairros.
- Rivais memoráveis.
- Reputação.
- Coleção.
- Bankroll.
- Eventos.
- Pequenos casos narrativos.

O objetivo final é fazer o jogador pensar:

> “Só mais uma mão. Só mais uma mesa. Só mais um bairro.”
