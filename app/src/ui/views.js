// Telas. Cada função recebe o estado e devolve HTML. Todo texto vindo dos dados passa por esc().
import { NIVEIS } from '../domain/historias.js';
import { filtrar, jogadas } from '../domain/historias.js';
import { MAX_DICAS, fatosCobertos, totalFatos, completa, contagem, jaPerguntada, ultimaResposta, tempoMs } from '../domain/session.js';
import { NIVEL_NOME, RESP, AVISO, esc, intervalo, mmss, pontos, avisoLinha, ehRascunho } from './format.js';

const totalHistorias = (dados) => NIVEIS.reduce((n, k) => n + dados.niveis[k].length, 0);

/* ---------- regiões que se atualizam sem redesenhar a tela ---------- */
export const regioes = {
  veredito(s) {
    const e = s.log[s.log.length - 1];
    if (!e) return `<p class="verdict__empty">${s.modo === 'solo' ? 'Escolha uma pergunta abaixo.' : 'Esperando a primeira pergunta do grupo.'}</p>`;
    const q = e.tipo === 'pergunta' ? s.historia.perguntas_canonicas[e.i].pergunta : '';
    return `${q ? `<p class="verdict__q">${esc(q)}</p>` : ''}<p class="verdict__word v-${e.resposta}">${RESP[e.resposta]}</p>`;
  },
  contadores(s) {
    const c = contagem(s);
    const r = ultimaResposta(s);
    const ult = s.modo === 'grupo'
      ? `<div><dt>Última resposta</dt><dd>${r ? `<span class="tag v-${r}">${RESP[r]}</span>` : '<span class="meta">Nenhuma</span>'}</dd></div>` : '';
    return `<dl class="counters"><div><dt>Perguntas</dt><dd>${c.perguntas}</dd></div><div><dt>Dicas</dt><dd>${c.dicas} de ${MAX_DICAS}</dd></div>${ult}</dl>`;
  },
  perguntas(s) {
    const lista = s.historia.perguntas_canonicas;
    return `<ul class="ask">${s.ordem.map((i) => {
      const feita = s.log.find((e) => e.tipo === 'pergunta' && e.i === i);
      return `<li><button type="button" class="ask__row" data-action="ask" data-i="${i}" data-key="ask-${i}" ${feita ? 'aria-disabled="true"' : ''}>
        <span>${esc(lista[i].pergunta)}</span>${feita ? `<span class="tag v-${feita.resposta}">${RESP[feita.resposta]}</span>` : ''}</button></li>`;
    }).join('')}</ul>`;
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
        ${regiao('perguntas', s)}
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
        <h2 class="section first">Responda</h2>
        <div class="answers" role="group" aria-label="Respostas">
          ${Object.keys(RESP).map((r) => `<button type="button" class="answer answer--${r}" data-action="answer" data-r="${r}" data-key="answer-${r}">${RESP[r]}</button>`).join('')}
        </div>
        <div id="r-contadores-m">${regioes.contadores(s)}</div>
        <div class="mt-sm" id="r-desfazer">${regioes.desfazer(s)}</div>
        <h2 class="section">Dicas</h2>
        <p class="meta">Leia a dica em voz alta. Cada uma conta no resultado.</p>
        ${regiao('dicas', s, 'aria-live="polite"')}
        <div class="actions mt-2xl">
          <button type="button" class="btn btn--primary" data-action="end" data-key="end">Encerrar e revelar</button>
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
    const venceu = s.desfecho === 'venceu';
    const ok = fatosCobertos(s);
    const c = contagem(s);
    const titulo = venceu ? 'Você descobriu.' : 'A solução.';
    const sub = s.desfecho === 'desistiu' ? 'Você desistiu antes de cobrir todos os fatos.' : s.desfecho === 'mestre' ? 'Encerrado pelo Mestre.' : 'Todos os fatos cobertos.';
    const v = h.verificacao || { base: '', afirmacoes: [] };
    const base = v.base === 'ficcao_plausivel'
      ? 'Situação inventada para o jogo. Nenhum fato do mundo real sustenta a solução.'
      : 'A solução usa fatos do mundo real, verificados em mais de uma fonte.';
    const fontes = [...new Map((v.afirmacoes || []).flatMap((a) => a.fontes || []).filter((f) => /^https?:\/\//.test(f.url)).map((f) => [f.url, f])).values()];
    const r = s.resultado;
    const recorde = venceu && r
      ? `<p class="meta mt-sm">${r.recorde ? 'Novo recorde nesta história.' : `Recorde anterior: ${pontos(r.anterior)} pontos.`}</p>` : '';
    const figuras = [
      venceu && r ? ['Pontos', pontos(r.pontos)] : null,
      ['Perguntas', c.perguntas], ['Dicas', c.dicas], ['Tempo', mmss(tempoMs(s))]
    ].filter(Boolean);
    return `<section class="result" aria-labelledby="t">
      <h1 class="title" id="t" tabindex="-1">${titulo}</h1>
      <p class="meta mt-sm">${esc(h.titulo)}. ${sub}</p>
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
