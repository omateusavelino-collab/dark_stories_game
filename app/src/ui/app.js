// Roteador e eventos. Mantém o estado (partida, progresso) e chama as regras de domain/.
import { NIVEIS, filtrar, sortear, acharPorId } from '../domain/historias.js';
import * as S from '../domain/session.js';
import { pontuar } from '../domain/scoring.js';
import * as P from '../domain/progresso.js';
import { AVISO } from './format.js';
import { telas, regioes } from './views.js';

const CHAVE_PARTIDA = 'darkstories.partida.v1';

export function iniciar({ dados, storage, raiz, nav, aleatorio = Math.random, agora = () => Date.now() }) {
  let progresso = P.carregar(storage, Object.keys(AVISO));
  let game = null;
  let ui = { aba: 'mesa', revelado: false, confirmar: null };

  if (dados && dados.niveis) {
    try { game = S.restaurar(JSON.parse(storage.get(CHAVE_PARTIDA) || 'null'), (id) => acharPorId(dados, id)); } catch (e) { game = null; }
  }

  const salvarProgresso = () => P.salvar(storage, progresso);
  const salvarPartida = () => {
    if (game) storage.set(CHAVE_PARTIDA, JSON.stringify(S.serializar(game)));
    else storage.remove(CHAVE_PARTIDA);
  };
  const novaUI = () => { ui = { aba: 'mesa', revelado: false, confirmar: null }; };
  const ctx = () => ({ dados, progresso, game, ui });

  /* ---------- partida ---------- */
  function comecar(modo, nivel) {
    const pool = filtrar(dados.niveis[nivel] || [], progresso.config.ocultar);
    const sorteio = sortear(pool, progresso.vistas, aleatorio, game ? game.historia.id : null);
    if (!sorteio) return false;
    if (sorteio.reiniciou) progresso = P.reiniciarVistas(progresso, pool.map((h) => h.id));
    progresso = P.marcarVista(progresso, sorteio.historia.id);
    salvarProgresso();
    game = S.criarSessao({ modo, nivel, historia: sorteio.historia, agora: agora(), aleatorio });
    novaUI();
    salvarPartida();
    return true;
  }

  function terminar(desfecho) {
    const fim = S.encerrar(game, desfecho, agora());
    if (fim === game) return;
    game = fim;
    const c = S.contagem(game);
    const pts = pontuar({ modo: game.modo, desfecho, perguntas: c.perguntas, dicas: c.dicas, nivel: game.nivel });
    let recorde = false; let anterior = null;
    if (desfecho === 'venceu') {
      const r = P.registrarVitoria(progresso, { historiaId: game.historia.id, pontos: pts, perguntas: c.perguntas, dicas: c.dicas, tempoMs: S.tempoMs(game) });
      progresso = r.estado; recorde = r.recorde; anterior = r.anterior;
      salvarProgresso();
    }
    game = { ...game, resultado: { pontos: pts, recorde, anterior } };
    salvarPartida();
    location.hash = '#/resultado';
  }

  /* ---------- roteador ---------- */
  function route() {
    const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    let html; let titulo = 'Dark Stories'; let emJogo = false;

    if (!dados || !dados.niveis) html = telas.erro();
    else if (a === 'nivel' && (b === 'solo' || b === 'grupo')) { html = telas.nivel(ctx(), b); titulo = 'Escolher nível. Dark Stories'; }
    else if (a === 'jogar' && (b === 'solo' || b === 'grupo') && NIVEIS.includes(c)) {
      if (comecar(b, c)) { location.replace('#/partida'); return; }
      html = telas.vazio(); titulo = 'Sem histórias. Dark Stories';
    }
    else if (a === 'partida') {
      if (!game) { location.replace('#/'); return; }
      if (game.desfecho) { location.replace('#/resultado'); return; }
      html = telas[game.modo === 'solo' ? 'solo' : 'grupo'](ctx());
      titulo = `${game.historia.titulo}. Dark Stories`; emJogo = true;
    }
    else if (a === 'resultado') {
      if (!game || !game.desfecho) { location.replace('#/'); return; }
      html = telas.resultado(ctx()); titulo = 'Resultado. Dark Stories';
    }
    else if (a === 'config') { html = telas.config(ctx()); titulo = 'Configurações. Dark Stories'; }
    else html = telas.inicio(ctx());

    nav.innerHTML = emJogo ? '' : '<a class="navlink" href="#/config">Configurações</a>';
    raiz.innerHTML = html;
    document.title = titulo;
    window.scrollTo(0, 0);
    const h1 = raiz.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  }

  /* ---------- atualização parcial da tela ---------- */
  const el = (id) => document.getElementById(id);
  function atualizar(ids) {
    for (const id of ids) {
      const alvo = el('r-' + id);
      if (alvo) alvo.innerHTML = id === 'confirmacao' ? regioes.confirmacao(ui) : regioes[id](game);
    }
    const m = el('r-contadores-m'); if (m) m.innerHTML = regioes.contadores(game);
    const d = el('r-desfazer'); if (d) d.innerHTML = regioes.desfazer(game);
    raiz.querySelectorAll('[data-factcount]').forEach((p) => { p.textContent = regioes.contagemFatos(game); });
  }
  function foco(chave) {
    let alvo = raiz.querySelector(`[data-key="${chave}"]`);
    if (alvo && alvo.getAttribute('aria-disabled') === 'true') alvo = null;
    if (!alvo && chave === 'hint') alvo = el('hint-last');
    if (alvo) alvo.focus();
  }
  function redesenharGrupo(chaveFoco) {
    raiz.innerHTML = telas.grupo(ctx());
    if (chaveFoco) foco(chaveFoco);
  }
  const grupo = () => game && game.modo === 'grupo';

  /* ---------- eventos ---------- */
  raiz.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-action]');
    if (!alvo) return;
    const acao = alvo.dataset.action;
    if (acao === 'reload') { location.reload(); return; }
    if (acao === 'descartar') { game = null; salvarPartida(); route(); return; }
    if (!game || game.desfecho) return;
    if (alvo.getAttribute('aria-disabled') === 'true') return;

    switch (acao) {
      case 'ask': {
        const i = Number(alvo.dataset.i);
        game = S.perguntar(game, i); salvarPartida();
        atualizar(['veredito', 'perguntas', 'fatos', 'contadores', 'vitoria']);
        const prox = S.proximaPergunta(game, i);
        foco(prox !== null ? 'ask-' + prox : 'win');
        break;
      }
      case 'hint':
        game = S.pedirDica(game); salvarPartida();
        atualizar(['dicas', 'contadores']);
        foco('hint');
        break;
      case 'giveup': ui.confirmar = 'desistir'; atualizar(['confirmacao']); foco('confirm-do'); break;
      case 'exit': ui.confirmar = 'sair'; if (grupo()) redesenharGrupo('confirm-do'); else { atualizar(['confirmacao']); foco('confirm-do'); } break;
      case 'end': ui.confirmar = 'encerrar'; redesenharGrupo('confirm-do'); break;
      case 'confirm-cancel': {
        const era = ui.confirmar; ui.confirmar = null;
        const volta = era === 'sair' ? 'exit' : era === 'encerrar' ? 'end' : 'giveup';
        if (grupo()) redesenharGrupo(volta); else { atualizar(['confirmacao']); foco(volta); }
        break;
      }
      case 'exit-do': game = null; salvarPartida(); location.hash = '#/'; break;
      case 'giveup-do': terminar('desistiu'); break;
      case 'end-do': terminar('mestre'); break;
      case 'win': terminar('venceu'); break;
      case 'tab':
        if (ui.aba === alvo.dataset.tab) break;
        ui.aba = alvo.dataset.tab; ui.revelado = false; redesenharGrupo(null); el('tab-' + ui.aba).focus();
        break;
      case 'reveal': ui.revelado = true; redesenharGrupo('answer-sim'); break;
      case 'hide': ui.revelado = false; redesenharGrupo('reveal'); el('tab-mestre').focus(); break;
      case 'answer':
        game = S.responder(game, alvo.dataset.r); salvarPartida();
        atualizar(['contadores']); alvo.focus();
        break;
      case 'undo':
        game = S.desfazer(game); salvarPartida();
        atualizar(['contadores']); foco(game.log.length ? 'undo' : 'answer-sim');
        break;
      default: break;
    }
  });

  raiz.addEventListener('change', (e) => {
    const alvo = e.target.closest('[data-action]');
    if (!alvo) return;
    if (alvo.dataset.action === 'aviso') {
      const k = alvo.dataset.k;
      const lista = alvo.checked ? progresso.config.ocultar.concat(k) : progresso.config.ocultar.filter((x) => x !== k);
      progresso = P.definirOcultar(progresso, lista); salvarProgresso();
    } else if (alvo.dataset.action === 'fact' && game && !game.desfecho) {
      game = S.marcarFato(game, alvo.dataset.id, alvo.checked); salvarPartida();
      atualizar([]);
    }
  });

  raiz.addEventListener('keydown', (e) => {
    const aba = e.target.closest('[role="tab"]');
    if (!aba || !game || game.desfecho) return;
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      ui.aba = ui.aba === 'mesa' ? 'mestre' : 'mesa'; ui.revelado = false;
      redesenharGrupo(null); el('tab-' + ui.aba).focus();
    }
  });

  window.addEventListener('hashchange', route);
  route();
}
