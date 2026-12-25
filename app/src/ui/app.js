// Roteador e eventos. Mantém o estado (partida, progresso) e chama as regras de domain/.
import { NIVEIS, filtrar, sortear, acharPorId } from '../domain/historias.js';
import * as S from '../domain/session.js';
import { pontuar } from '../domain/scoring.js';
import * as P from '../domain/progresso.js';
import { responder as oraculo, conferirTeoria, MENSAGENS } from '../domain/oraculo.js';
import { AVISO, RESP } from './format.js';
import { telas, regioes } from './views.js';

const CHAVE_PARTIDA = 'darkstories.partida.v1';

export function iniciar({ dados, storage, raiz, nav, aleatorio = Math.random, agora = () => Date.now() }) {
  let progresso = P.carregar(storage, Object.keys(AVISO));
  let game = null;
  let ui = { aba: 'mesa', revelado: false, confirmar: null, msg: '', msgTeoria: '', msgPalpite: '' };

  if (dados && dados.niveis) {
    try { game = S.restaurar(JSON.parse(storage.get(CHAVE_PARTIDA) || 'null'), (id) => acharPorId(dados, id)); } catch (e) { game = null; }
  }

  const salvarProgresso = () => P.salvar(storage, progresso);
  const salvarPartida = () => {
    if (game) storage.set(CHAVE_PARTIDA, JSON.stringify(S.serializar(game)));
    else storage.remove(CHAVE_PARTIDA);
  };
  const novaUI = () => { ui = { aba: 'mesa', revelado: false, confirmar: null, msg: '', msgTeoria: '', msgPalpite: '' }; };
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
    fecharPartida(desfecho, null);
  }

  /** Calcula pontos e recorde quando a partida termina (ou quando o jogador se autoavalia). */
  function fecharPartida(desfecho, julgamento) {
    const c = S.contagem(game);
    const pts = pontuar({ modo: game.modo, desfecho, julgamento, perguntas: c.perguntas, dicas: c.dicas, nivel: game.nivel });
    let recorde = false; let anterior = null;
    if (desfecho === 'venceu' || julgamento === 'acertei') {
      const r = P.registrarVitoria(progresso, { historiaId: game.historia.id, pontos: pts, perguntas: c.perguntas, dicas: c.dicas, tempoMs: S.tempoMs(game) });
      progresso = r.estado; recorde = r.recorde; anterior = r.anterior;
      salvarProgresso();
    }
    game = { ...game, resultado: { pontos: pts, recorde, anterior } };
    salvarPartida();
    if (location.hash === '#/resultado') route(); else location.hash = '#/resultado';
  }

  function autoavaliar(j) {
    const novo = S.julgar(game, j);
    if (novo === game) return;
    game = novo;
    fecharPartida('revelou', j);
  }

  /* ---------- perguntas livres e teoria (solo) ---------- */
  function perguntarTexto(texto) {
    const t = String(texto || '').trim();
    if (!t) { ui.msg = MENSAGENS.vazia; atualizar(['aviso']); return false; }
    const r = oraculo(game.historia, t);
    if (r.tipo !== 'resposta') { ui.msg = MENSAGENS[r.motivo] || MENSAGENS.sem_match; atualizar(['aviso']); return false; }
    const ant = S.respostaAnterior(game, r.i, t);
    if (ant) { ui.msg = `Você já fez uma pergunta equivalente. A resposta foi ${RESP[ant.resposta]}.`; atualizar(['aviso']); return false; }
    game = S.perguntarLivre(game, t, r); salvarPartida();
    ui.msg = '';
    atualizar(['veredito', 'historico', 'fatos', 'contadores', 'vitoria', 'aviso']);
    return true;
  }

  function conferirTexto(texto) {
    const t = String(texto || '').trim();
    if (t.length < 8) { ui.msgTeoria = 'Escreva um pouco mais sobre o que você acha que aconteceu.'; atualizar(['avisoTeoria']); return false; }
    const r = conferirTeoria(game.historia, t);
    const antes = S.fatosCobertos(game);
    game = S.registrarTeoria(game, r.cobertos); salvarPartida();
    const novos = r.cobertos.filter((id) => !antes.includes(id)).length;
    ui.msgTeoria = r.cobertos.length === 0
      ? 'Nada da sua teoria bateu com os fatos ainda. Continue perguntando ou peça uma dica.'
      : novos > 0
        ? `Sua teoria bate com ${r.cobertos.length} de ${r.total} fatos. ${novos === 1 ? '1 fato novo marcado.' : `${novos} fatos novos marcados.`}`
        : `Sua teoria bate com ${r.cobertos.length} de ${r.total} fatos, mas nenhum é novo.`;
    atualizar(['avisoTeoria', 'fatos', 'vitoria']);
    return true;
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
      if (alvo) alvo.innerHTML = (id === 'confirmacao' || id.startsWith('aviso')) ? regioes[id](ui) : regioes[id](game);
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
    if (acao === 'julgar' && game) { autoavaliar(alvo.dataset.j); return; }
    if (!game || game.desfecho) return;
    if (alvo.getAttribute('aria-disabled') === 'true') return;

    switch (acao) {
      case 'hint':
        game = S.pedirDica(game); salvarPartida();
        atualizar(['dicas', 'contadores']);
        foco('hint');
        break;
      case 'giveup': ui.confirmar = 'desistir'; atualizar(['confirmacao']); foco('confirm-do'); break;
      case 'resolvi': ui.confirmar = 'resolvi'; atualizar(['confirmacao']); foco('confirm-do'); break;
      case 'exit': ui.confirmar = 'sair'; if (grupo()) redesenharGrupo('confirm-do'); else { atualizar(['confirmacao']); foco('confirm-do'); } break;
      case 'end': ui.confirmar = 'encerrar'; redesenharGrupo('confirm-do'); break;
      case 'confirm-cancel': {
        const era = ui.confirmar; ui.confirmar = null;
        const volta = era === 'sair' ? 'exit' : era === 'encerrar' ? 'end' : era === 'resolvi' ? 'resolvi' : 'giveup';
        if (grupo()) redesenharGrupo(volta); else { atualizar(['confirmacao']); foco(volta); }
        break;
      }
      case 'exit-do': game = null; salvarPartida(); location.hash = '#/'; break;
      case 'giveup-do': terminar('desistiu'); break;
      case 'resolvi-do': terminar('revelou'); break;
      case 'end-do': terminar('mestre'); break;
      case 'win': terminar('venceu'); break;
      case 'tab':
        if (ui.aba === alvo.dataset.tab) break;
        ui.aba = alvo.dataset.tab; ui.revelado = false; redesenharGrupo(null); el('tab-' + ui.aba).focus();
        break;
      case 'reveal': ui.revelado = true; redesenharGrupo('answer-sim'); break;
      case 'hide': ui.revelado = false; redesenharGrupo('reveal'); el('tab-mestre').focus(); break;
      case 'palpite': {
        const quem = (el('quem') ? el('quem').value : '').trim();
        const r = alvo.dataset.r;
        game = S.palpite(game, r, quem, agora()); salvarPartida();
        if (game.desfecho) { fecharPartida('acertaram', null); break; }
        ui.msgPalpite = `Registrado: ${r === 'quase' ? 'Quase' : 'Errada'}${quem ? `, de ${quem}` : ''}. A Mesa mostra o resultado.`;
        if (el('quem')) el('quem').value = '';
        atualizar(['avisoPalpite', 'contadores']);
        alvo.focus();
        break;
      }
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

  raiz.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!game || game.desfecho || game.modo !== 'solo') return;
    const f = e.target;
    if (f.id === 'form-pergunta') {
      const campo = el('pergunta');
      if (perguntarTexto(campo.value)) campo.value = '';
      campo.focus();
    } else if (f.id === 'form-teoria') {
      conferirTexto(el('teoria').value);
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
