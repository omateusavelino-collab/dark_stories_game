// Telas. Cada função recebe o estado e devolve HTML. Todo texto vindo dos dados passa por esc().
import { NIVEIS } from '../domain/historias.js';
import { filtrar, jogadas } from '../domain/historias.js';
import { MAX_DICAS, MAX_NOME, MAX_TEXTO, fatosCobertos, totalFatos, completa, contagem, ultimaResposta, ultimoPalpite, tempoMs } from '../domain/session.js';
import { NIVEL_NOME, RESP, AVISO, esc, intervalo, mmss, pontos, avisoLinha, ehRascunho } from './format.js';

const VEREDITO_PALPITE = { correta: ['v-sim', 'Correta'], quase: ['v-parcial', 'Quase'], errada: ['v-nao', 'Errada'] };

const totalHistorias = (dados) => NIVEIS.reduce((n, k) => n + dados.niveis[k].length, 0);

/* ---------- regiões que se atualizam sem redesenhar a tela ---------- */
export const regioes = {
  veredito(s) {
    const e = s.log[s.log.length - 1];
    if (!e) return `<p class="verdict__empty">${s.modo === 'solo' ? 'Faça sua primeira pergunta.' : 'Esperando a primeira pergunta do grupo.'}</p>`;
    if (e.tipo === 'palpite') {
      const [cls, rot] = VEREDITO_PALPITE[e.resultado];
      return `<p class="verdict__q">${e.quem ? `${esc(e.quem)}: palpite` : 'Palpite do grupo'}</p><p class="verdict__word ${cls}">${rot}</p>`;
    }
    const q = e.tipo === 'pergunta' ? s.historia.perguntas_canonicas[e.i].pergunta : e.tipo === 'livre' ? e.texto : '';
    return `${q ? `<p class="verdict__q">${esc(q)}</p>` : ''}<p class="verdict__word v-${e.resposta}">${RESP[e.resposta]}</p>`;
  },
  aviso(ui) { return ui.msg ? esc(ui.msg) : ''; },
  avisoTeoria(ui) { return ui.msgTeoria ? esc(ui.msgTeoria) : ''; },
  avisoPalpite(ui) { return ui.msgPalpite ? esc(ui.msgPalpite) : ''; },
  historico(s) {
    const itens = s.log.filter((e) => e.tipo === 'livre' || e.tipo === 'pergunta').slice().reverse();
    if (!itens.length) return '<p class="meta">As perguntas que você fizer aparecem aqui.</p>';
    return `<ul class="history">${itens.map((e) => {
      const q = e.tipo === 'livre' ? e.texto : s.historia.perguntas_canonicas[e.i].pergunta;
      return `<li><span>${esc(q)}</span><span class="tag v-${e.resposta}">${RESP[e.resposta]}</span></li>`;
    }).join('')}</ul>`;
  },
  contadores(s) {
    const c = contagem(s);
    const r = ultimaResposta(s);
    const ult = s.modo === 'grupo'
      ? `<div><dt>Última resposta</dt><dd>${r ? `<span class="tag v-${r}">${RESP[r]}</span>` : '<span class="meta">Nenhuma</span>'}</dd></div>` : '';
    const pal = s.modo === 'grupo' ? `<div><dt>Palpites</dt><dd>${c.palpites}</dd></div>` : '';
    return `<dl class="counters"><div><dt>Perguntas</dt><dd>${c.perguntas}</dd></div><div><dt>Dicas</dt><dd>${c.dicas} de ${MAX_DICAS}</dd></div>${pal}${ult}</dl>`;
  },
  fatos(s) {
    const ok = fatosCobertos(s);
    return `<ul class="facts">${s.historia.fatos_chave.map((f, i) => {
      const on = ok.includes(f.id);
      return `<li class="${on ? 'is-found' : 'is-hidden'}"><span class="facts__n" aria-hidden="true">${i + 1}</span>
        <span class="facts__t">${on ? esc(f.texto) : 'Fato ainda escondido.'}<span class="facts__s">${on ? 'Descoberto' : 'Escondido'}</span></span></li>`;
    }).join('')}</ul>`;
  },
  contagemFatos(s) {
    const c = contagem(s);
    return `${c.fatos} de ${c.totalFatos} fatos`;
  },
  dicas(s) {
    const lista = s.historia.dicas.slice(0, s.dicas)
      .map((t, i) => `<li ${i === s.dicas - 1 ? 'id="hint-last" tabindex="-1"' : ''}><span class="hints__l">Dica ${i + 1}</span>${esc(t)}</li>`).join('');
    const mais = s.dicas < MAX_DICAS;
    return `<ul class="hints">${lista}</ul>
      <div class="actions"><button type="button" class="btn btn--secondary" data-action="hint" data-key="hint" ${mais ? '' : 'aria-disabled="true"'}>${mais ? `Pedir dica ${s.dicas + 1}` : 'Sem mais dicas'}</button></div>`;
  },
  confirmacao(ui) {
    if (!ui.confirmar) return '';
    const [texto, rotulo, acao] = {
      sair: ['Sair descarta esta partida.', 'Sair da partida', 'exit-do'],
      desistir: ['Desistir encerra a partida e mostra a solução.', 'Desistir e ver solução', 'giveup-do'],
      resolvi: ['Ver a solução encerra a partida. Depois você diz se acertou.', 'Ver a solução', 'resolvi-do'],
      encerrar: ['Encerrar mostra a solução para todos.', 'Encerrar e revelar', 'end-do']
    }[ui.confirmar];
    return `<div class="well strip" role="alert"><p>${texto}</p>
      <div class="actions"><button type="button" class="btn btn--primary" data-action="${acao}" data-key="confirm-do">${rotulo}</button>
      <button type="button" class="btn btn--secondary" data-action="confirm-cancel" data-key="confirm-cancel">Continuar jogando</button></div></div>`;
  },
  vitoria(s) {
    if (s.modo !== 'solo' || !completa(s)) return '';
    return `<div class="band--red"><p>Você cobriu todos os fatos.</p><button type="button" class="btn btn--primary" data-action="win" data-key="win">Ver a solução</button></div>`;
  },
  desfazer(s) {
    return `<button type="button" class="btn btn--quiet" data-action="undo" data-key="undo" ${s.log.length ? '' : 'aria-disabled="true"'}>Desfazer última resposta</button>`;
  }
};

const regiao = (id, s, extra = '') => `<div id="r-${id}" ${extra}>${regioes[id](s)}</div>`;
const regiaoConf = (ui) => `<div id="r-confirmacao">${regioes.confirmacao(ui)}</div>`;
const rascunhoTxt = (h) => (ehRascunho(h) ? ' Em revisão.' : '');

/* ---------- telas ---------- */
export const telas = {
  inicio({ dados, game }) {
    const n = totalHistorias(dados);
    const rascunhos = dados.rascunhos || 0;
    const emAndamento = game && !game.desfecho
      ? `<div class="well strip home__resume" role="status"><p>Partida em andamento: ${esc(game.historia.titulo)}. Começar outra descarta esta.</p>
          <div class="actions"><a class="btn btn--secondary" href="#/partida">Continuar</a>
          <button type="button" class="btn btn--quiet" data-action="descartar" data-key="descartar">Descartar</button></div></div>` : '';
    return `<section class="home" aria-labelledby="t">
      <div class="home__main">
        <h1 class="creed" id="t" tabindex="-1"><span>Uma cena.</span><span>Sim ou não.</span><span>A <span class="hot">verdade</span>.</span></h1>
        <p class="lead home__lead">Descubra o que aconteceu com perguntas de sim ou não.</p>
        ${emAndamento}
        <div class="actions actions--stack">
          <a class="btn btn--primary" href="#/nivel/solo">Jogar sozinho</a>
          <a class="btn btn--secondary" href="#/nivel/grupo">Jogar em grupo</a>
        </div>
        <p class="meta home__note">${rascunhos > 0 ? `Versão de teste: ${n} ${n === 1 ? 'história' : 'histórias'} no banco, ${rascunhos === n ? 'todas' : rascunhos} em revisão.` : `${n} ${n === 1 ? 'história' : 'histórias'} no banco.`}</p>
      </div>
      <ol class="record" aria-label="Como funciona">
        <li><span class="record__n" aria-hidden="true">1</span><div><p class="record__h">Leia o enigma.</p><p class="record__p">Uma cena curta e estranha. Algo nela não é o que parece.</p></div></li>
        <li><span class="record__n" aria-hidden="true">2</span><div><p class="record__h">Pergunte.</p><p class="record__p">Só cabem quatro respostas: sim, não, irrelevante ou parcial.</p></div></li>
        <li><span class="record__n" aria-hidden="true">3</span><div><p class="record__h">Cubra os fatos.</p><p class="record__p">Quando todos aparecem, a história se revela. Cada dica pesa na sua pontuação.</p></div></li>
      </ol>
    </section>`;
  },

  nivel({ dados, progresso }, modo) {
    const linhas = NIVEIS.map((n) => {
      const r = dados.rubrica[n];
      const todas = dados.niveis[n];
      const livres = filtrar(todas, progresso.config.ocultar);
      const falsas = r.pistas_falsas[0] === 0
        ? `até ${r.pistas_falsas[1]} ${r.pistas_falsas[1] === 1 ? 'pista falsa' : 'pistas falsas'}`
        : intervalo(r.pistas_falsas[0], r.pistas_falsas[1], 'pista falsa', 'pistas falsas');
      const tempo = intervalo(r.tempo_min[0], r.tempo_min[1], 'minuto', 'minutos').replace(' minutos', ' min');
      const o = `<p>${esc(intervalo(r.saltos[0], r.saltos[1], 'inferência', 'inferências'))} e ${esc(falsas)}.</p><p class="meta">${esc(tempo)} de partida.</p>`;
      if (!todas.length) {
        return `<li class="level level--off"><div class="level__row"><span class="level__name">${NIVEL_NOME[n]}</span><div class="level__what">${o}<p class="meta">Sem histórias neste nível ainda.</p></div></div></li>`;
      }
      if (!livres.length) {
        return `<li class="level level--off"><div class="level__row"><span class="level__name">${NIVEL_NOME[n]}</span><div class="level__what">${o}<p class="meta">Seus filtros de conteúdo escondem as histórias deste nível. <a href="#/config">Mudar avisos</a>.</p></div></div></li>`;
      }
      const j = jogadas(livres, progresso.vistas);
      const extra = `${j} de ${livres.length} ${livres.length === 1 ? 'jogada' : 'jogadas'}.${livres.some(ehRascunho) ? ' Em revisão.' : ''}`;
      return `<li class="level"><a class="level__row" href="#/jogar/${modo}/${n}"><span class="level__name">${NIVEL_NOME[n]}</span>
        <div class="level__what">${o}<p class="meta">${extra}</p></div><span class="level__go">Jogar</span></a></li>`;
    }).join('');
    return `<section class="levels__head" aria-labelledby="t">
      <h1 class="title" id="t" tabindex="-1">Escolha o nível</h1>
      <p class="lead">${modo === 'solo' ? 'Jogo solo.' : 'Jogo em grupo.'} Todo nível exige inferência: o fácil não é aquecimento.</p>
    </section>
    <ul class="levels" aria-label="Níveis">${linhas}</ul>
    <div class="actions mt-xl"><a class="btn btn--quiet" href="#/">Voltar ao início</a></div>`;
  },

  solo({ game: s, ui }) {
    const h = s.historia;
    return `${regiaoConf(ui)}
    <div class="play">
      <section class="play__main" aria-labelledby="t">
        <div class="play__head">
          <h1 class="title" id="t" tabindex="-1">${esc(h.titulo)}</h1>
          <p class="meta">${NIVEL_NOME[s.nivel]}. ${esc(avisoLinha(h))}${rascunhoTxt(h)}</p>
        </div>
        <p class="lead play__enigma">${esc(h.enigma)}</p>
        <div class="verdict" id="r-veredito" role="status" aria-live="polite" aria-atomic="true">${regioes.veredito(s)}</div>
        ${regiao('vitoria', s)}
        <h2 class="section">Pergunte</h2>
        <p class="progress" data-factcount>${regioes.contagemFatos(s)}</p>
        <form class="ask-form" id="form-pergunta" autocomplete="off" novalidate>
          <label class="ask-form__l" for="pergunta">Sua pergunta, de sim ou não</label>
          <div class="ask-form__row">
            <input class="field" id="pergunta" name="pergunta" type="text" maxlength="${MAX_TEXTO}" enterkeyhint="send" autocapitalize="sentences" placeholder="Ex.: Foi um acidente?" data-key="pergunta">
            <button type="submit" class="btn btn--primary" data-key="enviar">Perguntar</button>
          </div>
        </form>
        <p class="ask-note" id="r-aviso" role="status" aria-live="polite">${regioes.aviso(ui)}</p>
        <h3 class="subsection">Suas perguntas</h3>
        ${regiao('historico', s)}
        <h2 class="section">Sua teoria</h2>
        <p class="meta">Escreva o que você acha que aconteceu. O jogo confere com os fatos e marca os que você acertou.</p>
        <form class="ask-form" id="form-teoria" autocomplete="off" novalidate>
          <label class="ask-form__l sr" for="teoria">Sua teoria</label>
          <textarea class="field field--area" id="teoria" name="teoria" rows="3" maxlength="600" placeholder="Eu acho que..." data-key="teoria"></textarea>
          <div class="actions">
            <button type="submit" class="btn btn--secondary" data-key="conferir">Conferir teoria</button>
            <button type="button" class="btn btn--primary" data-action="resolvi" data-key="resolvi">Resolvi</button>
          </div>
        </form>
        <p class="ask-note" id="r-avisoTeoria" role="status" aria-live="polite">${regioes.avisoTeoria(ui)}</p>
      </section>
      <aside class="play__side" aria-label="Seu progresso">
        <h2 class="section first">Fatos</h2>
        <p class="progress" data-factcount>${regioes.contagemFatos(s)}</p>
        ${regiao('fatos', s)}
        <h2 class="section">Dicas</h2>
        <p class="meta">Cada dica desconta pontos.</p>
        ${regiao('dicas', s, 'aria-live="polite"')}
        ${regiao('contadores', s)}
        <div class="actions mt-2xl">
          <button type="button" class="btn btn--quiet" data-action="giveup" data-key="giveup">Desistir e ver solução</button>
          <button type="button" class="btn btn--quiet" data-action="exit" data-key="exit">Sair da partida</button>
        </div>
      </aside>
    </div>`;
  },

  grupo(ctx) {
    const { game: s, ui } = ctx;
    const h = s.historia;
    const aba = (id, nome) => `<button type="button" role="tab" class="tab" id="tab-${id}" aria-selected="${ui.aba === id}" aria-controls="panel" tabindex="${ui.aba === id ? 0 : -1}" data-action="tab" data-tab="${id}">${nome}</button>`;
    return `${regiaoConf(ui)}
    <section aria-labelledby="t">
      <h1 class="title" id="t" tabindex="-1">${esc(h.titulo)}</h1>
      <p class="meta">${NIVEL_NOME[s.nivel]}. ${esc(avisoLinha(h))}${rascunhoTxt(h)}</p>
      <div class="tabs table__tabs" role="tablist" aria-label="Visão do aparelho">${aba('mesa', 'Mesa')}${aba('mestre', 'Mestre')}</div>
      <div class="table__panel" id="panel" role="tabpanel" aria-labelledby="tab-${ui.aba}">${ui.aba === 'mesa' ? telas.mesa(ctx) : telas.mestre(ctx)}</div>
    </section>`;
  },

  mesa({ game: s }) {
    const dadas = s.historia.dicas.slice(0, s.dicas);
    return `<p class="table__enigma">${esc(s.historia.enigma)}</p>
      <div class="verdict" id="r-veredito" role="status" aria-live="polite" aria-atomic="true">${regioes.veredito(s)}</div>
      ${regiao('contadores', s)}
      <h2 class="section">Dicas dadas</h2>
      ${dadas.length ? `<ul class="hints">${dadas.map((t, i) => `<li><span class="hints__l">Dica ${i + 1}</span>${esc(t)}</li>`).join('')}</ul>` : '<p class="meta">Nenhuma dica até agora.</p>'}
      <div class="actions mt-2xl"><button type="button" class="btn btn--quiet" data-action="exit" data-key="exit">Sair da partida</button></div>`;
  },

  mestre({ game: s, ui }) {
    if (!ui.revelado) {
      return `<div class="lock stack"><h2 class="section first">Só o Mestre olha</h2>
        <p class="prose">A próxima parte mostra a solução. Vire o aparelho para longe dos jogadores antes de continuar.</p>
        <button type="button" class="btn btn--primary" data-action="reveal" data-key="reveal">Mostrar solução</button></div>`;
    }
    const ok = fatosCobertos(s);
    return `<div class="master">
      <div class="master__side">
        <h2 class="section first">Alguém chegou lá?</h2>
        <p class="meta">Ouça a teoria do grupo e diga se está certa. Correta encerra a partida.</p>
        <label class="ask-form__l" for="quem">Quem falou? (opcional)</label>
        <input class="field" id="quem" name="quem" type="text" maxlength="${MAX_NOME}" autocomplete="off" placeholder="Nome" data-key="quem">
        <div class="answers answers--3" role="group" aria-label="Conferir a teoria">
          <button type="button" class="answer answer--sim" data-action="palpite" data-r="correta" data-key="palpite-correta">Correta</button>
          <button type="button" class="answer answer--parcial" data-action="palpite" data-r="quase" data-key="palpite-quase">Quase</button>
          <button type="button" class="answer answer--nao" data-action="palpite" data-r="errada" data-key="palpite-errada">Errada</button>
        </div>
        <p class="ask-note" id="r-avisoPalpite" role="status" aria-live="polite">${regioes.avisoPalpite(ui)}</p>
        <h2 class="section">Responda</h2>
        <div class="answers" role="group" aria-label="Respostas">
          ${Object.keys(RESP).map((r) => `<button type="button" class="answer answer--${r}" data-action="answer" data-r="${r}" data-key="answer-${r}">${RESP[r]}</button>`).join('')}
        </div>
        <div id="r-contadores-m">${regioes.contadores(s)}</div>
        <div class="mt-sm" id="r-desfazer">${regioes.desfazer(s)}</div>
        <h2 class="section">Dicas</h2>
        <p class="meta">Leia a dica em voz alta. Cada uma conta no resultado.</p>
        ${regiao('dicas', s, 'aria-live="polite"')}
        <div class="actions mt-2xl">
          <button type="button" class="btn btn--secondary" data-action="end" data-key="end">Ninguém acertou: revelar</button>
          <button type="button" class="btn btn--quiet" data-action="hide" data-key="hide">Esconder solução</button>
        </div>
      </div>
      <div>
        <h2 class="section first">Solução</h2>
        <div class="well"><p class="prose master__solution">${esc(s.historia.solucao)}</p></div>
        <h2 class="section">Fatos a cobrir</h2>
        <p class="progress" data-factcount>${regioes.contagemFatos(s)}</p>
        <div class="checks checks--list">
          ${s.historia.fatos_chave.map((f, i) => `<label class="checkrow"><input type="checkbox" class="check" data-action="fact" data-id="${esc(f.id)}" ${ok.includes(f.id) ? 'checked' : ''}><span><span class="sr">Fato ${i + 1}: </span>${esc(f.texto)}</span></label>`).join('')}
        </div>
        <p class="meta mt-sm">Marque cada fato quando os jogadores o descobrirem.</p>
      </div>
    </div>`;
  },

  resultado({ game: s }) {
    const h = s.historia;
    const solo = s.modo === 'solo';
    const d = s.desfecho;
    const julgado = s.julgamento;
    const pendente = solo && d === 'revelou' && !julgado;
    const acertou = d === 'venceu' || d === 'acertaram' || (d === 'revelou' && julgado === 'acertei');
    const ok = fatosCobertos(s);
    const c = contagem(s);
    const titulo = pendente ? 'A solução.' : acertou ? (solo ? 'Você descobriu.' : 'Acertaram.') : julgado === 'quase' ? 'Quase.' : 'A solução.';
    const sub = pendente ? 'Compare com o que você pensou e diga se acertou.'
      : d === 'desistiu' ? 'Você desistiu antes de cobrir todos os fatos.'
      : d === 'mestre' ? 'Ninguém acertou. O Mestre revelou a solução.'
      : d === 'acertaram' ? (s.vencedor ? `Resolvido por ${esc(s.vencedor)}.` : 'Resolvido pelo grupo.')
      : d === 'revelou' ? (julgado === 'acertei' ? 'Você disse que acertou.' : julgado === 'quase' ? 'Você disse que chegou perto.' : 'Você disse que errou.')
      : 'Todos os fatos cobertos.';
    const v = h.verificacao || { base: '', afirmacoes: [] };
    const base = v.base === 'ficcao_plausivel'
      ? 'Situação inventada para o jogo. Nenhum fato do mundo real sustenta a solução.'
      : 'A solução usa fatos do mundo real, verificados em mais de uma fonte.';
    const fontes = [...new Map((v.afirmacoes || []).flatMap((a) => a.fontes || []).filter((f) => /^https?:\/\//.test(f.url)).map((f) => [f.url, f])).values()];
    const r = s.resultado;
    const comPontos = solo && r && !pendente && (d === 'venceu' || julgado === 'acertei' || julgado === 'quase');
    const recorde = comPontos && (d === 'venceu' || julgado === 'acertei')
      ? `<p class="meta mt-sm">${r.recorde ? 'Novo recorde nesta história.' : `Recorde anterior: ${pontos(r.anterior)} pontos.`}</p>` : '';
    const figuras = [
      comPontos ? ['Pontos', pontos(r.pontos)] : null,
      ['Perguntas', c.perguntas], ['Dicas', c.dicas],
      !solo ? ['Palpites', c.palpites] : null,
      ['Tempo', mmss(tempoMs(s))]
    ].filter(Boolean);
    const julgar = pendente ? `<div class="well judge" role="group" aria-label="Você acertou?">
        <p class="judge__q">Você acertou?</p>
        <div class="answers answers--3">
          <button type="button" class="answer answer--sim" data-action="julgar" data-j="acertei" data-key="j-acertei">Acertei</button>
          <button type="button" class="answer answer--parcial" data-action="julgar" data-j="quase" data-key="j-quase">Quase</button>
          <button type="button" class="answer answer--nao" data-action="julgar" data-j="errei" data-key="j-errei">Errei</button>
        </div>
        <p class="meta mt-sm">Acertei vale os pontos cheios, Quase vale metade e Errei não pontua.</p>
      </div>` : '';
    return `<section class="result" aria-labelledby="t">
      <h1 class="title" id="t" tabindex="-1">${titulo}</h1>
      <p class="meta mt-sm">${esc(h.titulo)}. ${sub}</p>
      ${julgar}
      <dl class="figures figures--${figuras.length}">${figuras.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>
      ${recorde}
      <div class="result__grid mt-2xl">
        <div>
          <h2 class="section first">O que aconteceu</h2>
          <p class="result__solution">${esc(h.solucao)}</p>
        </div>
        <div>
          <h2 class="section first">Fatos</h2>
          <ul class="facts">${h.fatos_chave.map((f, i) => {
            const on = ok.includes(f.id);
            return `<li class="${on ? 'is-found' : 'is-hidden'}"><span class="facts__n" aria-hidden="true">${i + 1}</span><span class="facts__t">${esc(f.texto)}<span class="facts__s">${on ? 'Descoberto' : 'Não descoberto'}</span></span></li>`;
          }).join('')}</ul>
          <h2 class="section">Base da história</h2>
          <p class="prose">${esc(base)}</p>
          ${fontes.length ? `<ul class="sources">${fontes.map((f) => `<li><a href="${esc(f.url)}" rel="noopener noreferrer">${esc(f.titulo)}</a></li>`).join('')}</ul>` : ''}
        </div>
      </div>
      <div class="actions actions--stack">
        <a class="btn btn--primary" href="#/nivel/${s.modo}">Outra história</a>
        <a class="btn btn--secondary" href="#/">Início</a>
      </div>
    </section>`;
  },

  config({ progresso }) {
    return `<section class="settings" aria-labelledby="t">
      <h1 class="title" id="t" tabindex="-1">Configurações</h1>
      <p class="lead">Esconda histórias que contenham o que você não quer jogar. Vale para a escolha de nível.</p>
      <h2 class="section">Avisos de conteúdo</h2>
      <div class="checks">${Object.keys(AVISO).map((k) => `<label class="checkrow"><input type="checkbox" class="check" data-action="aviso" data-k="${k}" ${progresso.config.ocultar.includes(k) ? 'checked' : ''}><span>Esconder histórias com ${AVISO[k].toLowerCase()}</span></label>`).join('')}</div>
      <div class="actions"><a class="btn btn--secondary" href="#/">Voltar</a></div>
    </section>`;
  },

  vazio() {
    return `<section class="state" aria-labelledby="t"><h1 id="t" tabindex="-1">Nenhuma história disponível</h1>
      <p class="prose">Seus filtros escondem todas as histórias deste nível, ou o nível ainda não tem nenhuma.</p>
      <div class="actions"><a class="btn btn--primary" href="#/config">Mudar avisos</a><a class="btn btn--secondary" href="#/nivel/solo">Voltar aos níveis</a></div></section>`;
  },

  erro() {
    return `<section class="state" role="alert" aria-labelledby="t"><h1 id="t" tabindex="-1">As histórias não carregaram</h1>
      <p class="prose">O arquivo de histórias não foi encontrado. Recarregue a página. Se continuar, o site precisa ser publicado de novo.</p>
      <div class="actions"><button type="button" class="btn btn--primary" data-action="reload">Recarregar</button></div></section>`;
  }
};
