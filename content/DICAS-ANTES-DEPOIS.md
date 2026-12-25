# Dicas: antes e depois

Você disse que as dicas eram muito parecidas com o enigma. Medi isso: a fração das palavras de cada dica que já aparece no enigma ou no título.

| Dica | Antes | Depois |
|---|---|---|
| 1 (ângulo novo) | 32% | 11% |
| 2 (um fato-chave) | 24% | 17% |
| 3 (quase a solução) | 24% | 21% |

**Como ler:** a dica 1 repetia 32% das palavras do enigma e agora repete 12%. A dica 3 continua perto de 20% porque ela precisa citar o assunto da história; o que muda é que ela deixa de entregar tudo de uma vez.

## A escada nova

1. **Dica 1** muda o ângulo: aponta o que investigar, sem reescrever o enigma.
2. **Dica 2** entrega um fato-chave com outras palavras.
3. **Dica 3** dá quase toda a solução e deixa a última ligação para o jogador.

Teste automático (`tests/dicas.test.mjs`) vigia isso: média de repetição, ausência de dicas copiadas, aberturas variadas e dica 1 que não entrega a solução.

## As 90 histórias

### DS-D-0001 Piloto automático (Difícil)

**Antes**

1. Ninguém atacou o avião: a causa foi invisível e silenciosa.
2. O que a tripulação respira mudou durante a subida, por causa de um ajuste esquecido no solo.
3. Um seletor em manual, um alarme confundido e o ar rarefeito deixaram o avião pilotando sozinho.

**Depois**

1. A causa foi preparada por uma tarefa rotineira, e três verificações seguintes não a perceberam.
2. A cabine não foi pressurizada na subida, e um alarme foi entendido como se fosse outro aviso.
3. Sem oxigênio suficiente, os pilotos perderam a consciência, e o avião seguiu no automático até o combustível acabar.

### DS-D-0002 As roupas na neve (Difícil)

**Antes**

1. A cena parece obra de outra pessoa, mas não foi.
2. O frio que o matou fez o corpo dele sentir o contrário do que acontecia.
3. Perto do fim, ele sentiu um calor falso e tirou a própria roupa.

**Depois**

1. O corpo é capaz de enganar a mente sobre o que está sentindo.
2. Em hipotermia grave, os vasos da pele relaxam, o sangue quente vai à superfície e dá uma sensação de calor.
3. Ele sentiu um calor falso e tirou a própria roupa, fenômeno chamado de despir paradoxal, que já fez a polícia suspeitar de crime.

### DS-D-0003 A noite sem vento (Difícil)

**Antes**

1. A causa não veio do ar nem do solo, e sim da água.
2. Algo estava guardado no fundo do lago havia muito tempo.
3. O gás era mais pesado do que o ar e seguiu o caminho dos vales.

**Depois**

1. Parte do perigo estava escondida debaixo da superfície, acumulando-se por anos.
2. O gás vinha de dentro da terra e ficava dissolvido na água funda, como o de um refrigerante fechado.
3. Algo agitou a água, o gás saiu de uma vez, e por ser mais pesado que o ar desceu pelos vales e deslocou o oxigênio dos vilarejos.

### DS-D-0004 A luz que não acendeu (Difícil)

**Antes**

1. O avião estava bem; o foco da tripulação não estava no avião.
2. Algo bem pequeno ocupou todas as cabeças.
3. O piloto automático deixou de fazer o que todos achavam que fazia.

**Depois**

1. Quando todos olham para o mesmo ponto, ninguém olha para o resto.
2. Um aviso do trem de pouso mobilizou toda a cabine, e a causa era só uma lâmpada queimada.
3. Alguém tocou nos comandos e desligou o piloto automático da altitude, e o avião desceu devagar por quatro minutos sem que ninguém olhasse os instrumentos.

### DS-D-0005 A dose a mais (Difícil)

**Antes**

1. O problema não estava num cabo nem numa peça: estava na lógica.
2. A máquina de antes era mais simples, e mais segura.
3. O erro dependia de como as pessoas digitavam, e testes lentos não o achavam.

**Depois**

1. Um erro que só aparece no ritmo certo passa por todos os testes lentos.
2. A máquina antiga tinha travas físicas contra dose alta, e a nova confiava no programa.
3. Um erro de concorrência no software, ativado por edição rápida, liberava doses muitas vezes maiores que a normal, e o fabricante atribuiu o problema a hardware.

### DS-D-0006 A doença do tremor (Difícil)

**Antes**

1. A causa não estava na água, nem no ar, nem em feitiço.
2. Um costume de respeito aos mortos explicava quem adoecia mais.
3. O agente não era um vírus nem uma bactéria.

**Depois**

1. Quem adoece e quem não adoece diz mais do que o próprio sintoma.
2. O agente não era vírus nem bactéria, e sim uma proteína infecciosa que se concentra no cérebro.
3. O costume de comer o cérebro dos mortos espalhava os príons, e por isso mulheres e crianças adoeciam mais; o kuru foi a primeira doença humana desse tipo.

### DS-D-0007 O turno da noite (Difícil)

**Antes**

1. A tragédia não nasceu de um único erro técnico.
2. A informação existia, mas estava no lugar errado e na hora errada.
3. As defesas contra o fogo estavam prontas, mas desligadas de propósito por outra razão.

**Depois**

1. A informação mais importante daquela noite estava no lugar errado e na hora errada.
2. Uma bomba estava incompleta, com um flange cego no lugar de uma válvula, e foi religada por quem não sabia disso.
3. O flange vazou condensado que explodiu; a bomba de água de incêndio estava em modo manual, e a passagem de turno e a permissão de trabalho falharam.

### DS-D-0008 O saguão dançante (Difícil)

**Antes**

1. O material não era o problema: o detalhe era.
2. Uma decisão tomada para facilitar a montagem mudou o caminho da carga.
3. O peso da festa não precisaria ter derrubado a estrutura.

**Depois**

1. Facilitar a montagem pode ter trocado, sem ninguém notar, o caminho por onde o peso descia.
2. No projeto, as hastes eram contínuas; na obra, foram usados dois conjuntos, e a conexão de cima passou a carregar o peso das duas.
3. A conexão do andar de cima suportou quase o dobro da carga prevista, e ninguém recalculou a alteração antes do dia da festa.

### DS-D-0009 A manhã gelada (Difícil)

**Antes**

1. A causa era uma peça simples, e não uma complexa.
2. O tempo, e não a máquina, deixou a peça vulnerável.
3. A decisão de lançar não tinha todas as informações.

**Depois**

1. Quem entendia do risco estava longe de quem decidia.
2. Anéis de borracha numa junta do propulsor perdem a capacidade de vedar quando a temperatura cai.
3. O frio endureceu os anéis, o gás quente vazou e rompeu o tanque, e a gerência reverteu a recomendação dos engenheiros que pediam para não lançar.

### DS-D-0010 A primeira refeição (Difícil)

**Antes**

1. O que a ameaçou não foi a fome em si.
2. A ajuda foi dada de forma rápida demais para um corpo adaptado à falta.
3. O que faltava no sangue eram minerais, e não calorias.

**Depois**

1. O corpo de quem passou fome aprendeu a economizar, e o primeiro prato desfaz esse acordo de uma vez.
2. Depois de muitos dias sem comer, os estoques de fósforo, potássio, magnésio e de uma vitamina estavam esgotados.
3. A comida liberou insulina, que puxou os poucos minerais restantes para dentro das células e deixou o coração e o cérebro sem eles; é a síndrome de realimentação.

### DS-D-0011 Quatro minutos no escuro (Difícil)

**Antes**

1. O avião estava bem, e as pessoas agiram com o que viam.
2. Um instrumento que mede a velocidade deu informação confusa.
3. O que parecia a atitude certa deixou o avião sem sustentação.

**Depois**

1. O que ajudava a pilotar deixou de ajudar justamente quando a informação ficou confusa.
2. Gelo nos sensores de velocidade fez as leituras divergirem, e o piloto automático se desligou.
3. Os pilotos, sem perceber o estol, puxaram o manche para trás, as asas perderam sustentação, e as caixas-pretas só foram achadas quase dois anos depois.

### DS-D-0012 A frase no meio do ruído (Difícil)

**Antes**

1. Nenhum avião tinha problema técnico; o problema era o que acontecia em volta.
2. Uma frase cortada por outra mudou o que se entendeu.
3. Quem duvidou foi tranquilizado por quem comandava.

**Depois**

1. Um ruído de poucos segundos apagou justamente a parte da mensagem que importava.
2. A mesma pista servia de rua para os aviões se moverem, e a neblina cobria trechos dela.
3. O comandante entendeu uma autorização de rota como se fosse de decolagem, duas falas simultâneas geraram ruído, e a dúvida de um engenheiro de voo foi tranquilizada com um sim.

### DS-D-0013 A lâmpada apagada (Difícil)

**Antes**

1. O que a equipe viu e o que acontecia eram duas coisas diferentes.
2. O treinamento mandava evitar o que, naquele dia, era o certo a fazer.
3. Nenhum equipamento deixou de existir: o que faltou foi saber o estado de cada um.

**Depois**

1. O que o painel mostrava e o que acontecia de fato eram duas coisas diferentes.
2. Uma válvula ficou presa aberta, e a água que resfriava o núcleo escapava por ela.
3. A lâmpada refletia o comando e não a posição real da válvula, e os operadores, por causa do nível aparentemente cheio, desligaram as bombas de emergência.

### DS-D-0014 O teste da turbina (Difícil)

**Antes**

1. O botão feito para salvar teve um defeito de projeto.
2. O teste era visto como elétrico, e a parte nuclear ficou de fora.
3. O reator estava num estado que poucos entendiam, e quem o operava não foi avisado.

**Depois**

1. O dispositivo de segurança tinha um defeito que só aparecia em condições muito específicas.
2. O reator tinha uma característica perigosa: em certas condições, mais vapor significava mais potência.
3. As barras de controle tinham um defeito de projeto: ao serem inseridas, aumentaram a reatividade no início, e o botão de emergência acelerou a destruição.

### DS-D-0015 Um interruptor de 28 volts (Difícil)

**Antes**

1. A causa estava no chão, anos antes.
2. Um componente barato ficou para trás numa atualização.
3. O que protegia o aquecedor deixou de proteger, sem ninguém saber.

**Depois**

1. Uma mudança de tensão numa parte do sistema não chegou a outra.
2. O interruptor termostático foi feito para uma tensão e acabou ligado a uma maior; os testes em solo o soldaram fechado.
3. Fios sem isolamento e o ventilador do tanque de oxigênio geraram um curto-circuito, o tanque explodiu, e a tripulação usou o módulo lunar como bote salva-vidas.

### DS-D-0016 Três circuitos, um estilhaço (Difícil)

**Antes**

1. Os três sistemas, que deveriam se cobrir, tinham um ponto em comum.
2. Sem comandos, restaram os motores.
3. A origem estava numa inspeção que não via o que procurava.

**Depois**

1. Três sistemas de reserva só protegem se não tiverem um ponto fraco em comum.
2. Estilhaços de uma peça do motor atingiram os canos dos três sistemas, que passavam todos pela mesma região.
3. O disco do ventilador se partiu por uma trinca de fadiga não detectada na inspeção, e os pilotos conseguiram guiar o avião só pela potência dos motores.

### DS-D-0017 Peças usadas (Difícil)

**Antes**

1. A carga não era o que o rótulo dizia, nem o que ninguém imaginava.
2. A segurança falhou em várias camadas, não numa só.
3. O compartimento onde o fogo nasceu não tinha como avisar.

**Depois**

1. O fogo nasceu de algo que ninguém tinha motivo para tratar como perigoso.
2. As peças eram geradores químicos de oxigênio, parte do sistema das máscaras, e foram embaladas e identificadas de forma imprópria.
3. O fogo, alimentado a oxigênio, tornou o avião incontrolável, e o compartimento de carga não tinha detector de fumaça, porque a autoridade não exigia.

### DS-D-0018 Um parafuso gigante (Difícil)

**Antes**

1. O que falhou estava feito para se desgastar, e ninguém olhava o desgaste.
2. A rotina de cuidado tinha sido espaçada, com permissão.
3. Um único ponto sem reserva decidia o controle do nariz.

**Depois**

1. Algumas peças são projetadas para gastar, e quem deve vigiá-las pode ter espaçado demais as visitas.
2. O parafuso do sistema que inclina a superfície da cauda gira dentro de uma porca cujas roscas se desgastam.
3. A lubrificação insuficiente gastou as roscas, os intervalos de inspeção tinham sido estendidos com aprovação, e sem a rosca o avião perdeu o controle do nariz.

### DS-D-0019 Uma tira de metal (Difícil)

**Antes**

1. O que estava no caminho não pertencia ao avião.
2. O dano não veio do pneu em si, mas da pressão que ele provocou.
3. Quando o avião já não podia parar, nada mais podia ser feito.

**Depois**

1. O primeiro erro não foi cometido por quem caiu.
2. Um pneu estourou ao passar sobre um pedaço de metal e lançou fragmentos contra a parte de baixo.
3. O impacto gerou um surto de pressão que rompeu o tanque de combustível, o vazamento pegou fogo, e o avião não conseguiu subir.

### DS-D-0020 Seis camadas de proteção (Difícil)

**Antes**

1. Cada camada de proteção existia no papel, e nenhuma funcionou no momento.
2. O que escapou desceu, em vez de subir.
3. A cidade encostava na cerca da fábrica.

**Depois**

1. Um sistema de defesa só vale quando funciona no minuto em que é preciso.
2. Água entrou num tanque de um produto que reage violentamente com ela, e a temperatura e a pressão subiram.
3. A refrigeração, o lavador de gases e a tocha falharam, o gás mais pesado que o ar cobriu bairros colados à fábrica, e não havia aviso nem plano de emergência.

### DS-D-0021 Trinta e sete segundos (Difícil)

**Antes**

1. A causa não estava nos motores nem no combustível.
2. Um programa que funcionava foi levado para uma máquina diferente.
3. A reserva era uma cópia, e não uma alternativa.

**Depois**

1. Um programa que funcionava foi levado para uma máquina diferente, onde as regras eram outras.
2. Um número grande demais foi guardado num espaço pequeno, e o computador parou de calcular.
3. A conversão de 64 para 16 bits, herdada do foguete anterior, estourou, e a unidade reserva, com o mesmo programa, falhou ao mesmo tempo.

### DS-D-0022 O oitavo servidor (Difícil)

**Antes**

1. Uma peça de software que ninguém usava continuou existindo.
2. Um sinal de configuração passou a ter um segundo significado.
3. O que parou o dano foi desligar uma configuração, e não um botão de emergência.

**Depois**

1. Um programa velho que ninguém usava mais continuava guardado, esperando.
2. A atualização foi manual, sem conferência automática de que todas as máquinas estavam iguais.
3. Um indicador de configuração reaproveitado reativou uma função antiga que não reconhecia ordens já preenchidas, e ela enviou milhões de ordens.

### DS-D-0023 Oitenta e dois segundos (Difícil)

**Antes**

1. A causa começou semanas antes, e quase ninguém a viu.
2. O que protegia do calor foi atingido por algo macio.
3. A parte técnica foi a mais fácil de explicar.

**Depois**

1. O dano e a catástrofe estavam separados por semanas, e ninguém ligou um ao outro.
2. Um pedaço de material leve atingiu a borda de uma asa e abriu um rombo na proteção contra o calor.
3. Na volta, o ar superaquecido entrou na asa e derreteu a estrutura, e a comissão disse que a cultura de gestão pesou tanto quanto a causa física.

### DS-D-0024 Carne contaminada (Difícil)

**Antes**

1. O mapa dizia o que o açougue não dizia.
2. O vento ajudou a desenhar a linha das vítimas.
3. A cidade só aceitou investigadores de fora depois de muito tempo.

**Depois**

1. Uma explicação oficial pode ser testada comparando onde cada caso aconteceu.
2. As vítimas e os animais formavam uma faixa estreita que seguia a direção do vento, a partir de um prédio da cidade.
3. Esporos de antraz escaparam de uma instalação militar, o vento os levou pela faixa, e cientistas independentes só puderam confirmar depois de anos.

### DS-D-0025 Os dois mais seguros do céu (Difícil)

**Antes**

1. Cada tecnologia de segurança dependia de outra estar ligada.
2. Um aparelho que fala com os outros ficou calado.
3. O relatório oficial não procura culpados.

**Depois**

1. Cada tecnologia de proteção dependia de que outra estivesse funcionando.
2. Um aparelho que informa a posição e a altitude de cada avião ficou em modo de espera em um deles.
3. O transponder desligado de um deles tirou do ar o aviso de proximidade, e as duas aeronaves se encontraram no mesmo nível.

### DS-D-0026 A última da lista (Difícil)

**Antes**

1. A doença não veio da rua, e sim de um laboratório.
2. A vítima não trabalhava com o vírus.
3. A pergunta principal ficou sem resposta.

**Depois**

1. Uma doença extinta na natureza ainda podia estar guardada em algum lugar.
2. Um laboratório universitário ainda mantinha o vírus para pesquisa, no mesmo prédio onde ela trabalhava.
3. O vírus escapou do laboratório de Birmingham, uma fotógrafa morreu, e a investigação não conseguiu dizer como ele saiu.

### DS-D-0027 Sábado ao meio-dia (Difícil)

**Antes**

1. O perigo se formou enquanto ninguém olhava.
2. O que saiu pela chaminé não era o produto da fábrica.
3. O pior atraso foi o da informação.

**Depois**

1. O pior risco se formou enquanto ninguém olhava.
2. Um lote interrompido ficou cheio de material quente, sem agitação e sem resfriamento automático.
3. A reação descontrolada superaqueceu o reator e formou dioxina, que saiu pelo disco de ruptura, e a falta de informação atrasou a proteção da população.

### DS-D-0028 O remendo (Difícil)

**Antes**

1. Uma solução provisória fez o trabalho de uma peça definitiva.
2. Faltava, na fábrica, alguém com a competência para questionar o remendo.
3. O lugar mais protegido da fábrica ficava perto demais do perigo.

**Depois**

1. Quem desenhou o conserto não tinha a formação para isso.
2. Um tubo improvisado ligou dois reatores, e ninguém o calculou nem o testou como se fosse uma peça permanente.
3. O tubo rompeu, soltou ciclo-hexano que formou uma mistura inflamável e explodiu, e a sala de controle, perto demais, desabou sobre quem estava nela.

### DS-D-0029 Mil e quatrocentos (Difícil)

**Antes**

1. O teste existia para dar um aviso, e deu.
2. A explicação que a equipe aceitou não existe na física que os investigadores aceitam.
3. A última barreira também não conseguiu fechar o poço.

**Depois**

1. Um aviso foi dado e recebeu uma explicação que o fez parecer inofensivo.
2. Um dos tubos indicou pressão alta onde deveria haver zero, o que significava que algo empurrava de baixo para cima.
3. A equipe atribuiu o valor a um efeito que os investigadores dizem não existir, aceitou o teste e retirou a lama que segurava o poço.

### DS-D-0030 O motor que estava bom (Difícil)

**Antes**

1. O motor bom foi sacrificado por uma conclusão apressada.
2. O que parecia a prova de que estavam certos tinha outra explicação.
3. Havia quem tivesse visto a verdade, e ela ficou no fundo do avião.

**Depois**

1. A confirmação que parecia prova de acerto tinha outra explicação.
2. Nos modelos antigos, o ar da cabine vinha de um motor específico, e os pilotos estavam habituados a isso.
3. O motor danificado seguiu ligado até a hora do pouso e cedeu quando exigiram potência, e o saudável já tinha sido desligado; quem viu as chamas estava longe da cabine de comando.

### DS-F-0001 Noite sem luz (Fácil)

**Antes**

1. Pense no que a falta de luz levou a família a fazer.
2. O aparelho que ajudou a família durante a noite estava no lugar errado.
3. O que saiu do escapamento dele entrou na casa sem cheiro e sem cor.

**Depois**

1. Uma casa fechada pode ficar perigosa por dentro sem nenhum sinal que dê para ver, ouvir ou sentir.
2. Para ter luz e manter a geladeira ligada, eles usaram uma máquina movida a combustível e a deixaram na garagem.
3. O escapamento de qualquer motor a combustão solta monóxido de carbono, um gás que apaga a consciência antes de dar qualquer aviso.

### DS-F-0002 O bote (Fácil)

**Antes**

1. O problema estava no que eles bebiam, não em faltar algo para beber.
2. Havia algo dissolvido naquela água que o corpo não consegue eliminar de graça.
3. Eles bebiam água do mar, e cada gole os desidratava mais.

**Depois**

1. O que importa aqui é do que o líquido era feito, e não quanto havia dele.
2. Tudo em volta do bote era salgado, e para livrar o corpo do sal os rins precisam de água doce.
3. Os rins não fazem urina mais salgada que o mar, então cada gole obriga o corpo a gastar mais água do que recebeu.

### DS-F-0003 A sopa do parque (Fácil)

**Antes**

1. O problema estava no que eles colheram, não em como cozinharam.
2. Ferver não adiantou: o veneno aguenta calor.
3. A melhora do segundo dia foi falsa; o veneno já atacava o fígado.

**Depois**

1. Um cozinheiro experiente pode acertar na receita e errar na identificação do ingrediente.
2. A espécie colhida tem uma toxina que não se desfaz com calor, por mais tempo que se cozinhe.
3. O mal-estar passa por um tempo, e é justamente nessa trégua que o veneno destrói o fígado, sem ninguém perceber.

### DS-F-0004 A roça amarga (Fácil)

**Antes**

1. O problema estava na raiz, não na água nem na panela.
2. A dona do sítio sabia que aquela raiz pedia outro preparo.
3. A variedade amarga guarda cianeto, que o preparo da farinha remove.

**Depois**

1. Existe um jeito de preparar certos alimentos que, sem ele, os transforma em perigo.
2. A planta tem duas versões, uma própria para a mesa e outra amarga, que guarda cianeto e precisa de preparo longo.
3. Ralar, deixar descansar e torrar é o que tira o veneno da variedade amarga, e descascar e cozinhar não faz isso.

### DS-F-0005 Peixe do dia (Fácil)

**Antes**

1. O problema estava no tipo de peixe, e não em como foi frito.
2. O veneno desse peixe aguenta o calor e bloqueia os nervos.
3. A paralisia chega a tudo, mas a mente continua funcionando.

**Depois**

1. Quem pesca precisa saber o que está comendo antes de acender o fogo.
2. Um peixe comum em águas quentes guarda um veneno que resiste à fritura e atinge os nervos, não o estômago.
3. O veneno desliga os músculos, até os da respiração, mas não desliga o cérebro: a pessoa fica lúcida até o fim.

### DS-F-0006 Tarde de inverno (Fácil)

**Antes**

1. O fogo começou sem que ninguém o acendesse e sem eletricidade.
2. Pense num objeto de decoração perto da janela.
3. Um globo de vidro fez o que uma lupa faz.

**Depois**

1. O fogo não precisou de chama, de fagulha nem de gente: algo de fora da casa fez o trabalho.
2. Um enfeite de vidro redondo, perto da janela, junta os raios do sol num ponto, como uma lupa faz.
3. Um globo de vidro na janela concentrou a luz num ponto de uma manta, e o tecido esquentou até pegar fogo.

### DS-F-0007 O deck novo (Fácil)

**Antes**

1. O fogo nasceu do trabalho do dia, mas só apareceu horas depois.
2. Algo que ele jogou fora esquentou sozinho.
3. O óleo do verniz esquenta ao secar, e os panos amassados guardaram o calor.

**Depois**

1. Algumas reações químicas esquentam sozinhas, e o calor só vira perigo quando fica preso.
2. O produto que protege a madeira libera calor enquanto seca, e panos amassados juntos guardam esse calor.
3. Panos molhados com esse óleo, amontoados, esquentam até pegar fogo sozinhos, e podem levar horas para isso.

### DS-F-0008 Bolsa da visita (Fácil)

**Antes**

1. A causa entrou em casa naquela tarde, junto com a visita.
2. Um doce que não engorda e não faz mal a nós.
3. O adoçante do chiclete é perigoso só para cães.

**Depois**

1. Algo que é seguro para nós pode ser um veneno para quem anda de quatro patas.
2. Em muitos produtos sem açúcar existe um adoçante que, nos cães, faz a insulina disparar.
3. O adoçante xilitol, de chicletes e balas, derruba o açúcar do sangue do cão em poucas horas e pode destruir o fígado.

### DS-F-0009 Um depois do outro (Fácil)

**Antes**

1. Ninguém atacou ninguém: o perigo estava dentro do tanque.
2. O impulso de ajudar levou um a um para o mesmo lugar.
3. O ar do tanque era impróprio, e ninguém o mediu antes de descer.

**Depois**

1. Aqui o perigo estava num único lugar, e a vontade de ajudar fez a conta subir.
2. Dejetos fermentando num espaço fechado soltam gases que tiram o oxigênio e sufocam em segundos.
3. O primeiro desmaiou ao entrar, e cada um dos seguintes entrou para socorrer, sem medir o ar e sem corda de resgate.

### DS-F-0010 Mergulho de verão (Fácil)

**Antes**

1. O dia estava quente, mas o lago não.
2. O corpo tem um reflexo involuntário ao tocar água muito fria.
3. O choque do frio fez ele inspirar sem controle, com a cabeça na água.

**Depois**

1. O corpo tem reflexos que decidem sozinhos, e a água muito gelada acende um deles.
2. O lago de montanha estava gelado mesmo com o calor, e esse susto de frio faz a pessoa puxar o ar sem querer.
3. Quem mergulha de repente na água gelada inspira de forma involuntária, e se a cabeça já está debaixo d'água, o pulmão se enche.

### DS-F-0011 O desafio (Fácil)

**Antes**

1. O que a matou é algo que o corpo precisa todos os dias.
2. Ela exagerou na quantidade, em pouco tempo.
3. Água em excesso diluiu o sódio do sangue e o cérebro inchou.

**Depois**

1. Quase tudo que mata em excesso é algo que o corpo, em pequena dose, precisa.
2. Ela bebeu litros de água em poucas horas, bem mais do que os rins conseguem eliminar.
3. O excesso de água diluiu o sal do sangue, as células incharam, e o inchaço do cérebro causou as convulsões.

### DS-F-0012 Festa na piscina (Fácil)

**Antes**

1. O que matou ela quase nunca é como a TV mostra.
2. Ela precisou do pouco fôlego que tinha para respirar.
3. Quem se afoga não grita nem acena, e parece estar brincando.

**Depois**

1. A cena de afogamento que vemos em filmes e a que acontece de verdade são bem diferentes.
2. Quem está se afogando gasta todo o fôlego tentando respirar, e por isso não sobra voz para pedir ajuda.
3. O afogamento real é rápido e silencioso, e a pessoa parece estar só brincando, com os braços empurrando a água para baixo.

### DS-F-0013 Ceia de Natal (Fácil)

**Antes**

1. O erro estava antes de o peru entrar no óleo.
2. Duas coisas no preparo fizeram o óleo sair da panela.
3. O peru ainda tinha gelo e a panela tinha óleo demais, perto da casa.

**Depois**

1. A receita não era o problema: o problema estava na preparação, antes de o prato chegar ao fogo.
2. Dois erros se somaram: a quantidade de óleo na panela e o estado da carne que entrou nela.
3. Carne com gelo dentro faz o óleo quente espirrar, e o excesso de óleo transborda e cai na chama, a poucos metros da casa.

### DS-F-0014 Panela lenta (Fácil)

**Antes**

1. O problema estava num ingrediente, e a carne e o arroz estavam bons.
2. A panela mantinha o prato morno, mas não quente o bastante.
3. Um feijão cru tem uma toxina que só uma fervura forte destrói.

**Depois**

1. Quem adoeceu foi quem comeu o prato todo, mas só um dos ingredientes era o culpado.
2. Um grão que parece inofensivo tem uma toxina natural, e ela só some com fervura forte.
3. O cozimento lento fica abaixo da temperatura necessária para destruir a toxina do feijão vermelho cru, que causa vômito e diarreia.

### DS-F-0015 Doce na chupeta (Fácil)

**Antes**

1. O problema veio de algo que os adultos da casa comem sem risco.
2. Alguém tentou acalmar o bebê com algo doce.
3. O mel pode guardar esporos de uma bactéria, e o intestino do bebê ainda não os barra.

**Depois**

1. O que é carinho para um adulto pode ser risco para quem tem poucos meses de vida.
2. Um alimento doce de origem natural pode guardar esporos que o intestino de um bebê ainda não consegue barrar.
3. Esporos do mel germinam no intestino do bebê, e a bactéria libera uma toxina que enfraquece músculos e nervos.

### DS-F-0016 A rua que virou rio (Fácil)

**Antes**

1. Pense em algo muito grande que estava guardado perto da rua.
2. O que escorreu era doce e espesso.
3. Um tanque cheio de melaço se rompeu.

**Depois**

1. Um acidente industrial pode atingir quem passa na rua sem ter nada a ver com a fábrica.
2. O que estava guardado num reservatório gigante era doce, grosso e pesado, e escapou de uma vez.
3. Um tanque com milhões de litros de melaço se rompeu, e a onda grudenta correu mais rápido que uma pessoa, prendendo e sufocando.

### DS-F-0017 Só vinte minutos (Fácil)

**Antes**

1. O perigo estava no carro, não no dia.
2. Um carro parado esquenta como uma estufa.
3. Vidros entreabertos não impediram o calor de crescer em vinte minutos.

**Depois**

1. A temperatura do lado de fora diz pouco sobre a temperatura do lado de dentro de um carro fechado.
2. Um veículo parado funciona como uma estufa, e deixar uma fresta nos vidros quase não muda isso.
3. O interior do carro sobe cerca de dez graus em dez minutos, e um cachorro não suda como nós, por isso o corpo dele superaquece em pouco tempo.

### DS-F-0018 Disse que estava bem (Fácil)

**Antes**

1. O que parecia ser o fim do perigo era só uma pausa.
2. O dano estava escondido, e crescia por dentro.
3. Bastaria um atendimento rápido para evitar o desfecho.

**Depois**

1. Um trauma pode parecer superado e ainda estar em andamento por dentro.
2. O sangue se acumulou devagar dentro do crânio, e por um tempo o cérebro conseguiu compensar.
3. Essa pausa de aparente normalidade é um fenômeno conhecido da medicina: quando a pressão no crânio passa do limite, a piora é rápida.

### DS-F-0019 A carona da festa (Fácil)

**Antes**

1. O que mantinha a sobremesa gelada era o problema.
2. Algo que 'some' ao esquentar saía do isopor.
3. O gás do gelo-seco ficou preso no carro fechado.

**Depois**

1. Aquilo que conservava o doce frio também alterava o que eles inspiravam.
2. Uma forma especial de gelo, que não vira água, vira gás quando esquenta.
3. O gelo-seco é dióxido de carbono sólido: no carro fechado o gás se acumulou, deslocou o oxigênio e não tem cor nem cheiro.

### DS-F-0020 Arroz de domingo (Fácil)

**Antes**

1. O problema começou depois do cozimento, e não durante.
2. O arroz esperou o dia inteiro fora da geladeira.
3. A toxina que se formou nas horas de espera aguenta o micro-ondas.

**Depois**

1. Esquentar de novo mata o micróbio, mas não o que ele deixou pronto.
2. Os esporos de uma bactéria comum no arroz sobrevivem ao cozimento e crescem quando a panela esfria devagar.
3. Enquanto o arroz esperou fora da geladeira, a bactéria produziu uma toxina que o micro-ondas não destrói.

### DS-F-0021 Duas caixinhas (Fácil)

**Antes**

1. Cada remédio estava certo; o problema estava na soma.
2. Os dois remédios tinham um ingrediente em comum.
3. O fígado não deu conta do que foi tomado, e os sinais pareciam gripe.

**Depois**

1. Cada caixa, sozinha, estava certa: o problema só aparece quando se olha para as duas juntas.
2. Remédios com nomes e usos diferentes podem ter um mesmo ingrediente ativo.
3. O paracetamol dos dois remédios se somou acima do limite diário, e o excesso gera uma substância que destrói o fígado.

### DS-F-0022 Perto da areia (Fácil)

**Antes**

1. O perigo não estava nas ondas, e sim na água que se movia por baixo delas.
2. O nadador que se afogou fez o contrário do que a calma recomenda.
3. Uma corrente os levou para longe da areia, e o esforço direto contra ela o esgotou.

**Depois**

1. Quem vive de nadar também precisa saber como o mar se movimenta por baixo das ondas.
2. Um canal estreito de água corre da areia para o fundo, mais rápido que um atleta, e não puxa ninguém para baixo.
3. Quem luta contra a corrente de retorno se esgota, e quem boia ou nada de lado sai dela.

### DS-F-0023 Abrigo na chuva (Fácil)

**Antes**

1. O perigo não estava no que eles tocaram.
2. A chuva fez o trabalho de levar algo da árvore até a pele deles.
3. Uma árvore de praia com seiva cáustica pingou, com a chuva, sobre os dois.

**Depois**

1. A vegetação de algumas praias é mais perigosa do que parece, mesmo sem ser tocada.
2. A água da chuva escorre pelas folhas e carrega o que está na superfície delas.
3. A seiva da manchineel, uma das árvores mais tóxicas do mundo, desceu com a chuva e queimou a pele do casal.

### DS-F-0024 O silo (Fácil)

**Antes**

1. O silo não tinha nada de estranho no ar; o perigo estava no chão.
2. Milho em movimento não se comporta como milho parado.
3. Os grãos agiram como areia movediça enquanto a máquina descarregava.

**Depois**

1. Um material seco e sólido pode se comportar como um líquido quando está em movimento.
2. A máquina ligada fazia o grão escoar para baixo, e o peso do rapaz puxou o milho ainda mais depressa.
3. O grão em movimento age como areia movediça, soterra em segundos, e quem está do lado de fora não tem força para puxar.

### DS-F-0025 Lanche natural (Fácil)

**Antes**

1. O problema não era a fruta que ele comia havia anos.
2. Algo escondido dentro do caroço é perigoso em quantidade.
3. A semente do damasco, mastigada, libera cianeto.

**Depois**

1. Natural não quer dizer sem risco, e a parte que se come faz toda a diferença.
2. O que ele comeu fica escondido no centro do caroço e, quando mastigado, libera uma substância que vira cianeto.
3. As autoridades de saúde dizem que bastam poucas sementes por vez para passar do limite seguro, e ele comeu uma tigela.

### DS-F-0026 Louça na tempestade (Fácil)

**Antes**

1. O perigo não veio pela porta nem pela janela.
2. Havia algo na cozinha ligando a casa ao exterior.
3. O raio percorreu os canos até a torneira.

**Depois**

1. Dentro de casa nem tudo é isolado do que acontece na rua.
2. A corrente elétrica de um raio viaja por tubos e fios que vêm de fora, e a água conduz bem essa corrente.
3. O raio caiu perto, percorreu os canos até a torneira, e passou pelo corpo dela porque suas mãos estavam na água.

### DS-F-0027 O fôlego longo (Fácil)

**Antes**

1. O corpo dele traiu o preparo que ele achava que ajudava.
2. Respirar rápido antes do mergulho enganou o corpo.
3. O oxigênio acabou e ele apagou, sem se debater.

**Depois**

1. Um truque para segurar o fôlego por mais tempo pode virar uma armadilha.
2. Respirar rápido antes do mergulho tira o aviso de que o ar acabou, mas não deixa mais oxigênio no corpo.
3. Na água, o oxigênio acabou sem alarme, ele perdeu a consciência e se afogou sem se debater, mesmo num trecho raso.

### DS-F-0028 A xícara de chá (Fácil)

**Antes**

1. A água parecia calma, mas guardava calor demais.
2. A xícara perfeita foi parte do problema.
3. O café solúvel deu às bolhas o gatilho que faltava.

**Depois**

1. Um líquido pode ficar mais quente do que o ponto em que deveria ferver e, mesmo assim, parecer calmo.
2. Uma xícara lisa e limpa não tem pontos onde as primeiras bolhas possam começar.
3. A água ficou superaquecida e, ao receber a colher, ferveu toda de uma vez e foi lançada para fora.

### DS-F-0029 Batatas da despensa (Fácil)

**Antes**

1. O que parecia só 'batata velha' era o problema.
2. A luz e o tempo na despensa mudaram a batata.
3. A toxina da batata verde aguenta o forno.

**Depois**

1. Um alimento comum pode mudar de natureza quando fica esquecido em certas condições.
2. A luz e o tempo fazem a batata produzir uma substância defensiva, que se concentra no verde e nos brotos.
3. O tubérculo exposto à luz produz solanina, uma toxina que dá amargor e não se desfaz no forno.

### DS-F-0030 Deixa ele dormir (Fácil)

**Antes**

1. O que parecia um sono comum escondia algo grave.
2. O corpo dele perdeu proteções que funcionam sem a gente pensar.
3. Ninguém chamou ajuda, achando que o sono resolveria.

**Depois**

1. Passar o efeito com o tempo só funciona quando o corpo ainda se protege sozinho.
2. O excesso de bebida desacelera a respiração, derruba a temperatura e apaga o reflexo que impede de engasgar.
3. Dormir não resolve uma overdose: a pessoa pode parar de respirar ou se asfixiar, e o certo é chamar a emergência.

### DS-M-0001 Pano de fundo (Médio)

**Antes**

1. O problema não estava em quem posava para a foto.
2. Alguém aparecia na foto sem ter sido convidado a estar nela.
3. Alguém dentro da casa, justamente quando todos estavam fora dela.

**Depois**

1. A parte mais importante de uma foto nem sempre está em quem posa para ela.
2. No instante do clique, todos os moradores estavam no jardim, e mesmo assim havia alguém dentro da casa.
3. Um desconhecido morava escondido no sótão e foi flagrado na janela de cima, ao fundo, olhando para o quintal.

### DS-M-0002 O ensopado do Ártico (Médio)

**Antes**

1. Pense em qual animal eles caçaram, e não em como cozinharam.
2. Uma parte específica desse animal concentra algo que, em excesso, faz mal ao ser humano.
3. Uma vitamina, em dose gigante, descamou a pele deles.

**Depois**

1. Em lugares extremos, o que alimenta um predador pode envenenar quem o come.
2. A parte do animal que concentra mais substâncias do que o corpo humano aguenta é o fígado.
3. O fígado do urso-polar acumula vitamina A, e uma refeição grande causa sonolência, dor de cabeça forte e descamação da pele.

### DS-M-0003 O lago que sumiu (Médio)

**Antes**

1. Havia outra atividade humana no mesmo lugar, escondida debaixo da água.
2. O furo na superfície abriu caminho para um espaço enorme embaixo.
3. A água doce dissolveu o sal e foi alargando o buraco até o lago inteiro escoar.

**Depois**

1. Uma obra feita em cima de outra pode abrir um caminho que ninguém previu.
2. Embaixo do lago havia galerias de uma mina de sal em funcionamento, e algo perfurou o teto delas.
3. A água doce dissolveu o sal, o buraco cresceu, e o lago inteiro escorreu para dentro da mina, levando a plataforma de perfuração.

### DS-M-0004 Sete frascos (Médio)

**Antes**

1. Sete mortes sem ligação entre si têm algo em comum que ninguém viu de início.
2. O produto não foi contaminado por um acaso: alguém agiu.
3. O mistério nunca teve culpado, mas deixou um legado em todo frasco de remédio.

**Depois**

1. As vítimas não se conheciam, e ainda assim cada uma tomou algo vindo da mesma origem.
2. O produto foi adulterado com veneno antes de chegar às mãos de cada vítima.
3. Alguém colocou cianeto em cápsulas de um analgésico e devolveu os frascos às prateleiras; ninguém foi condenado, mas as embalagens passaram a ter lacre.

### DS-M-0005 Sem combustível a 12 mil metros (Médio)

**Antes**

1. O avião não falhou: faltou o que o fazia andar.
2. O problema começou com uma conta, e não com uma peça quebrada.
3. Uma unidade de medida trocada deixou o tanque pela metade.

**Depois**

1. Uma máquina nova e uma tabela antiga: o perigo morava na ponte entre as duas.
2. Com o medidor quebrado, alguém converteu litros em peso usando o fator de uma unidade que o avião não adotava.
3. A conversão errada entre libras e quilos fez o avião sair com menos da metade do que precisava, e os pilotos tiveram que planar.

### DS-M-0006 As mãos dos doutores (Médio)

**Antes**

1. A diferença entre as alas era quem atendia, e não o prédio.
2. O que os estudantes faziam antes de ir para a maternidade importava.
3. Uma solução para lavar as mãos reduziu as mortes, mas ninguém queria acreditar.

**Depois**

1. A diferença de resultado estava no que cada equipe fazia antes de entrar na sala.
2. Os estudantes saíam da sala de dissecação e examinavam as pacientes sem lavar as mãos.
3. As mãos dos médicos levavam a infecção dos cadáveres para as mães; lavá-las com cal clorada salvou vidas, mas a ideia foi recusada porque a teoria dos germes ainda não existia.

### DS-M-0007 A esquina do cólera (Médio)

**Antes**

1. O que as pessoas bebiam importava mais do que o que respiravam.
2. Um mapa revelou o que ninguém via.
3. A comparação entre duas companhias de água reforçou a prova.

**Depois**

1. Uma explicação que todos aceitam pode ser derrubada por um desenho no papel.
2. As mortes se agrupavam em volta de um ponto onde todos iam buscar algo para beber.
3. A bomba de água da rua estava contaminada por esgoto e o cólera se espalhava pelo que as pessoas bebiam; tirar a manivela da bomba fez o surto recuar.

### DS-M-0008 As pintoras do relógio (Médio)

**Antes**

1. O que elas faziam para o acabamento levava um material à boca.
2. O material que brilhava no escuro era muito mais perigoso do que parecia.
3. O corpo trata esse material como se fosse um mineral dos ossos.

**Depois**

1. O brilho que fazia a fama do produto também era a origem do problema.
2. Para conseguir um traço fino, as operárias passavam a ponta do pincel pelos lábios.
3. A tinta que brilhava no escuro continha rádio, que o corpo trata como cálcio e guarda nos ossos, onde a radiação destrói o tecido.

### DS-M-0009 O mel do mar Negro (Médio)

**Antes**

1. O perigo veio das flores que as abelhas visitaram.
2. A quantidade comida decidiu quão mal cada soldado ficou.
3. Era um veneno natural, e ninguém morreu.

**Depois**

1. A natureza também fabrica venenos, e as abelhas só repassam o que encontram.
2. As abelhas colheram néctar de uma planta de flores vistosas, comum na região, e o mel carregou uma toxina dela.
3. A grayanotoxina do néctar de rododendros deixa o mel perigoso: um pouco dá embriaguez, muito dá delírio, e ninguém morre.

### DS-M-0010 A convenção do hotel (Médio)

**Antes**

1. A causa estava no prédio, e não nas pessoas.
2. Os testes procuravam germes que já eram conhecidos.
3. Algo que esfria o ar também alimentou os germes.

**Depois**

1. Se nenhum exame conhecido encontra o culpado, talvez ele ainda não tenha sido descoberto.
2. Quem passou pelo prédio adoeceu e quem não passou ficou bem: o problema estava num sistema do próprio edifício.
3. Uma bactéria nova se multiplicava na água da torre do ar-condicionado e era respirada em forma de névoa, sem passar de pessoa para pessoa.

### DS-M-0011 O ensaio da cápsula (Médio)

**Antes**

1. O ar da cabine era mais perigoso do que parecia.
2. O que devia permitir a saída ficou preso pela própria pressão.
3. Um teste 'sem risco' tinha pouca preparação para o risco que existia.

**Depois**

1. Um teste considerado seguro pode esconder um risco que ninguém colocou na conta.
2. O ar da cabine era diferente do que respiramos, e esse ar faz coisas comuns queimarem como pólvora.
3. Em oxigênio puro, uma faísca elétrica incendiou o interior; a escotilha abria para dentro e não cedeu, e a equipe de emergência não estava pronta.

### DS-M-0012 Cinco dias sem ver os pés (Médio)

**Antes**

1. O que as pessoas faziam para se aquecer também as ameaçava.
2. O tempo parado impediu que a fumaça fosse embora.
3. Uma lei posterior tentou impedir que isso se repetisse.

**Depois**

1. A cidade inteira fez o que sempre faz no inverno, e dessa vez deu muito errado.
2. O combustível do aquecimento era de má qualidade, e uma camada de ar parado manteve a fumaça junto ao chão.
3. Carvão sujo queimado em massa num frio fora do comum formou um smog que não subiu, matou milhares e levou a uma lei do ar limpo.

### DS-M-0013 O brilho azul (Médio)

**Antes**

1. O que parecia sucata valia mais pelo que continha do que pelo metal.
2. O pó era tão bonito que as pessoas quiseram mostrá-lo a outras.
3. Foi preciso um aparelho de medição para dar nome ao que acontecia.

**Depois**

1. O mais perigoso desse achado não era o que se via, e sim o que estava lá dentro.
2. O brilho azul vinha de um pó radioativo que ninguém reconheceu como perigoso.
3. A cápsula de césio-137 de um aparelho de radioterapia foi vendida como sucata, o pó brilhante foi distribuído por curiosidade, e centenas de pessoas ficaram contaminadas.

### DS-M-0014 Duas milhas por hora (Médio)

**Antes**

1. O choque em si foi pequeno, e o perigo só vinha depois.
2. A carga do navio era um segredo que quase ninguém conhecia.
3. Quem foi olhar o que ardia não sabia o que arderia.

**Depois**

1. O dano não veio do impacto, e sim do conteúdo de um dos dois.
2. Na bandeira que deveria avisar do perigo não havia nada, e a carga era feita de explosivos.
3. Barris de combustível no convés se acenderam com as faíscas do choque, os curiosos foram ver o fogo, e vinte minutos depois a carga explodiu.

### DS-M-0015 Fumaça colorida (Médio)

**Antes**

1. O que alimentava o fogo estava no campo e na guerra.
2. Uma cidade acostumada a incêndios o trata como espetáculo.
3. Os bombeiros foram combater algo que não conheciam.

**Depois**

1. Um mesmo produto pode ser alimento para a terra e arma de guerra.
2. O adubo guardado lá embaixo também é um explosivo, e o instinto de proteger o produto atrasou o combate ao fogo.
3. O nitrato de amônio é fertilizante e também explosivo: o fogo foi tratado como comum, os curiosos e os bombeiros ficaram perto, e o navio explodiu.

### DS-M-0016 A ilha de papel (Médio)

**Antes**

1. O fogo foi rápido, mas a saída foi a questão.
2. A decoração parecia um paraíso e queimava como palha.
3. Uma porta feita para entrar mal servia para sair.

**Depois**

1. Um incêndio mata mais pelo caminho que bloqueia do que pelas chamas.
2. A casa tinha mais que o dobro do público permitido, e a decoração era toda de material que queima fácil.
3. A saída principal era uma única porta giratória, que se obstruiu; as outras estavam trancadas, escondidas ou abriam para dentro, e as regras mudaram depois.

### DS-M-0017 Botes a mais (Médio)

**Antes**

1. O perigo não estava no mar, mas junto ao cais.
2. O que foi pensado para salvar acabou pesando em cima.
3. Os botes nunca foram usados.

**Depois**

1. Uma medida criada para salvar vidas pode piorar o problema que já existia.
2. O navio já era conhecido por balançar demais, e a nova lei acrescentou peso no alto.
3. O peso extra dos botes, a multidão que se deslocava e a água de lastro não resolveram o balanço, e o navio rolou ainda preso ao cais.

### DS-M-0018 A marcha da banda (Médio)

**Antes**

1. O material da própria lona alimentou o fogo.
2. A música que tocava não era para o público.
3. Para escapar, muita gente precisou fazer um buraco onde não havia saída.

**Depois**

1. O que parecia proteção contra a chuva era, na verdade, combustível.
2. A música não era para o público: era um aviso combinado entre os funcionários do circo.
3. A cobertura tinha sido tratada com parafina e gasolina, queimou e caiu em dez minutos, e as saídas estavam congestionadas ou bloqueadas por corredores de animais.

### DS-M-0019 Os gatos que dançavam (Médio)

**Antes**

1. A vila vivia do mar, e o mar tinha algo a mais.
2. Os gatos foram o primeiro aviso, e ninguém o entendeu.
3. Os médicos temeram contágio, mas a doença vinha do prato.

**Depois**

1. Os primeiros sinais vieram de quem comia o mesmo que as pessoas, e ninguém os levou a sério.
2. Uma fábrica jogava na baía resíduos que continham um metal pesado.
3. O mercúrio virou metilmercúrio na água, se acumulou nos peixes e adoeceu primeiro os gatos, depois as pessoas e seus filhos.

### DS-M-0020 A festa da sujeira (Médio)

**Antes**

1. Quem cuidava dos doentes não adoecia.
2. O prato dos doentes era sempre o mesmo.
3. O que faltava era uma vitamina, e não uma bactéria.

**Depois**

1. Quando todos procuram um culpado vivo, talvez o culpado seja uma ausência.
2. Quem adoecia vivia de uma dieta pobre, baseada em milho, e quem cuidava deles e comia melhor ficava bem.
3. Faltava niacina, uma vitamina, na dieta pobre; carne e leite curavam, e o médico provou que não era contágio engolindo secreções de doentes.

### DS-M-0021 Dois navios, uma rota (Médio)

**Antes**

1. A única diferença entre as duas viagens estava no prato.
2. O médico acertou o remédio e errou o motivo.
3. O arroz que os marinheiros comiam tinha perdido algo importante.

**Depois**

1. O que separa quem sobrevive de quem adoece pode estar no prato, e não no ar.
2. Na viagem em que quase ninguém adoeceu, o cardápio tinha carne, pão, vegetais e leite condensado.
3. O beribéri vem da falta de vitamina B1, comum numa dieta de arroz polido; misturar cevada ao arroz fez a doença sumir, embora o médico atribuísse a cura à proteína.

### DS-M-0022 O remédio sem efeitos (Médio)

**Antes**

1. A salvação veio de uma pessoa que pediu provas.
2. O remédio parecia seguro porque ninguém tinha olhado para os bebês.
3. Um país evitou quase tudo, e a lei mudou por causa disso.

**Depois**

1. A tragédia que não aconteceu num país depende de alguém que disse não.
2. A revisora quis ver estudos sobre o efeito no feto, e a empresa não os tinha.
3. A talidomida causou malformações em milhares de bebês em outros países, e a recusa da revisora fez a droga nunca ser vendida nos Estados Unidos.

### DS-M-0023 A cozinheira saudável (Médio)

**Antes**

1. A fonte da doença não estava na água, e sim em quem preparava a comida.
2. Ela nunca adoeceu, e por isso não acreditava.
3. Ela não aceitou o diagnóstico e foi levada à força.

**Depois**

1. Procurar o culpado em quem está bem parece absurdo, mas foi o que resolveu.
2. A mulher carregava a bactéria sem sentir nada e a passava para a comida pelas mãos.
3. Uma portadora saudável de tifo contaminava as refeições sem adoecer, foi a primeira identificada na América do Norte e, por não aceitar o diagnóstico, foi levada à quarentena.

### DS-M-0024 O vento de quarenta por hora (Médio)

**Antes**

1. A ponte não caiu por falta de resistência ao peso.
2. O balanço que todos viam era um aviso, e não um espetáculo.
3. O vento não precisava bater no ritmo certo: o próprio movimento da ponte fazia isso.

**Depois**

1. Uma explicação de livro didático pode ser bonita e ainda assim estar errada.
2. O piso era estreito e raso, e a obra já balançava na vertical desde o começo.
3. Não foi ressonância: foi flutter aeroelástico, em que o movimento do piso muda o fluxo do ar, e o vento passa a empurrar a estrutura no ritmo certo.

### DS-M-0025 A brisa do domingo (Médio)

**Antes**

1. O que parecia poder, na verdade, era peso em lugar errado.
2. O aviso veio antes, e foi ignorado.
3. Uma salva de tiros deixou abertas as portas por onde o mar entrou.

**Depois**

1. Houve um aviso claro antes da partida, e ele foi ignorado por causa de quem mandava.
2. O problema era de equilíbrio: havia peso demais acima da linha da água.
3. Peso demais no alto, portinholas abertas e pressão para zarpar: uma rajada inclinou o casco, a água entrou, e ele afundou perto do cais.

### DS-M-0026 Janela quadrada (Médio)

**Antes**

1. Passar nos testes de resistência não era o mesmo que durar.
2. O formato de uma abertura pesava mais do que o tamanho.
3. O que quebra metal é a repetição, e não um único esforço.

**Depois**

1. Uma estrutura pode passar em todos os testes de carga e mesmo assim se desgastar por dentro, voo após voo.
2. O formato das aberturas concentrava tensão nos cantos, e a cabine inflava e relaxava a cada viagem.
3. A fadiga do metal nos cantos das janelas quase quadradas rompeu a fuselagem, e os modelos seguintes ganharam janelas ovais.

### DS-M-0027 Pouso perfeito (Médio)

**Antes**

1. O pouso foi perfeito, e o perigo já tinha passado minutos antes.
2. Não havia espaço nos assentos para o que teria salvado a tripulação.
3. Uma peça pequena abriu cedo demais.

**Depois**

1. Se o pouso foi bom e a tripulação morreu, a causa veio antes de chegar ao solo.
2. Uma válvula pequena abriu na hora errada, e os três não usavam trajes de proteção.
3. A cabine perdeu o ar quando os módulos se separaram, a mais de cem quilômetros de altura; sem trajes, os três morreram, e a cápsula pousou sozinha.

### DS-M-0028 Louco como um chapeleiro (Médio)

**Antes**

1. A causa estava no ofício, e não nos trabalhadores.
2. Algo usado para melhorar o material subia como vapor no ar da oficina.
3. O personagem famoso não é um bom retrato da doença real.

**Depois**

1. Algumas palavras do dia a dia vêm das profissões e dos riscos que elas escondem.
2. O metal usado para tratar o pelo era aquecido, e o vapor dele era respirado em salas fechadas.
3. Era intoxicação por mercúrio, que ataca o sistema nervoso; já o personagem famoso de 1865 age de um jeito diferente do da doença.

### DS-M-0029 Sábado às cinco (Médio)

**Antes**

1. O que matou foi o que impedia a saída, e não só o fogo.
2. Portas trancadas para controlar quem saía valeram mais que a vida.
3. Os bombeiros chegaram, mas o que tinham não alcançava.

**Depois**

1. O fogo foi rápido, mas o que decidiu quem viveu foi onde estava a porta e se ela abria.
2. Uma escada era trancada por fora, a outra abria só para dentro, e a de incêndio era frágil.
3. Saídas trancadas, uma escada de incêndio que desabou e escadas de bombeiros curtas transformaram um fogo de retalhos em 146 mortes e levaram a leis de segurança.

### DS-M-0030 A represa que ficou de pé (Médio)

**Antes**

1. A estrutura que todos temiam romper resistiu, e o perigo veio do lado.
2. O que caiu na água fez a água se mover como nunca.
3. O aviso existia: a montanha já tinha dado sinais.

**Depois**

1. O perigo que todos vigiavam não foi o que causou o desastre.
2. Uma enorme massa de rocha da encosta vizinha caiu dentro da água.
3. A rocha do Monte Toc caiu no reservatório, a onda passou por cima da barragem intacta e destruiu as vilas do vale, apesar dos avisos sobre a encosta.
