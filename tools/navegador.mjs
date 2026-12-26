// Navegador sem tela para conferir o jogo e tirar fotos, sem instalar nada além do que o projeto já usa (Chrome + o pacote ws).
// Sobe o servidor de verdade numa porta local com banco temporário e conversa com o Chrome pelo protocolo de depuração.
//   import { abrirJogo } from './navegador.mjs';  const j = await abrirJogo();  await j.entrar();  await j.foto('x.png');  await j.fechar();
// O Chrome é procurado em LY_CHROME e nos lugares de costume do Windows e do Linux.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { WebSocket } from 'ws';

const RAIZ = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')));
const dorme = ms => new Promise(r => setTimeout(r, ms));
const chrome = () => [process.env.LY_CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));

export async function abrirJogo({ largura = 390, altura = 844, porta = 8799, env = {} } = {}) {
  const exe = chrome(); if (!exe) throw new Error('Chrome não encontrado. Defina LY_CHROME com o caminho do executável.');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-foto-')), base = `http://127.0.0.1:${porta}`;
  const srv = spawn(process.execPath, ['server/iniciar.js'], { cwd: RAIZ, env: { ...process.env, LY_PORTA: String(porta), LY_BANCO: path.join(tmp, 't.db'), NODE_NO_WARNINGS: '1', ...env }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/saude')).ok) break; } catch (e) { await dorme(200); } }
  const nav = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(tmp, 'perfil')}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  process.on('exit', () => { try { nav.kill(); srv.kill(); } catch (e) { /* já fechou */ } });   // um roteiro que quebra no meio não deixa navegador aberto
  let dev = null; for (let i = 0; i < 100 && !dev; i++) { try { dev = fs.readFileSync(path.join(tmp, 'perfil', 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) { await dorme(100); } }
  if (!dev) throw new Error('O Chrome não abriu a porta de depuração.');
  const alvo = (await (await fetch(`http://127.0.0.1:${dev}/json/list`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((ok, erro) => { ws.once('open', ok); ws.once('error', erro); });
  let n = 0; const espera = new Map(), erros = [];
  ws.on('message', d => { const m = JSON.parse(d); if (m.id && espera.has(m.id)) { const [ok, erro] = espera.get(m.id); espera.delete(m.id); m.error ? erro(new Error(m.error.message)) : ok(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(m.params.args.map(a => a.value ?? a.description).join(' ')); });
  const cdp = (method, params = {}) => new Promise((ok, erro) => { const id = ++n; espera.set(id, [ok, erro]); ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.setBypassCSP', { enabled: true });
  const J = {
    base, erros, cdp, banco: path.join(tmp, 't.db'),
    // abre o arquivo do jogo direto do disco, sem servidor (modo solo, sem conta): node tools/build.mjs antes
    async irArquivo(busca = '?dev&novo') { await cdp('Page.navigate', { url: 'file:///' + path.join(RAIZ, 'dist/Lumorya.html').replace(/\\/g, '/') + busca }); await J.esperar('globalThis.__BW && __BW.tempo > 0.3'); },
    // pc = true: janela de computador (sem toque, um pixel por pixel)
    async tamanho(w, h, pc = false) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: pc ? 1 : 2, mobile: !pc }); await cdp('Emulation.setTouchEmulationEnabled', { enabled: !pc }); await dorme(250); },
    // roda código na página; aceita await no topo e devolve o valor da última expressão `return`
    async avaliar(js) { const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async esperar(cond, ms = 15000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await J.avaliar(`return !!(${cond})`)) return true; if (erros.length && Date.now() - t0 > 2500) break; await dorme(80); } throw new Error('esperei demais por: ' + cond + ' · erros da página: ' + JSON.stringify(erros.slice(0, 2)).slice(0, 700)); },   // com erro na página, desiste em 2,5 s
    async ir(caminho = '/?dev') { await cdp('Page.navigate', { url: base + caminho }); await J.esperar('globalThis.__BW && __BW.tempo > 0.3'); },
    async foto(arquivo) { fs.mkdirSync(path.dirname(arquivo), { recursive: true }); const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(arquivo, Buffer.from(r.data, 'base64')); return arquivo; },
    dorme,
    // toque de dedo num ponto da tela (em pixels de CSS) e tecla segurada por um tempo
    async toque(x, y) { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: Math.round(x), y: Math.round(y) }] }); await dorme(40); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    async tecla(key, baixo) { await cdp('Input.dispatchKeyEvent', { type: baixo ? 'keyDown' : 'keyUp', key, code: key, windowsVirtualKeyCode: { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 }[key] || 0 }); },
    // onde um ponto do mapa (em pixels do jogo) aparece na tela
    async naTela(wx, wy) { return J.avaliar(`const r = document.querySelector('#tela').getBoundingClientRect(); return [r.left + (${wx} - Math.round(__BW.cam.x)) / __BW.vw * r.width, r.top + (${wy} - Math.round(__BW.cam.y)) / __BW.vh * r.height];`); },
    // toca num morador, num móvel ou numa porta do mapa atual, pelo id
    async tocarEm(id) {
      const [wx, wy] = await J.avaliar(`const m = __BW.mundo, n = m.npcs.find(q => q.id === '${id}'), u = m.usos.find(q => q.id === '${id}'), p = m.portas.find(q => q.sala === '${id}'); if ('${id}' === 'saida') return [(m.saida[0] + 0.5) * 16, m.saida[1] * 16 + 8]; if (n) return [n.x * 16, n.y * 16 - 12]; if (u) return [(u.alvo[0] + (u.alvo[2] || 1) / 2) * 16, u.alvo[1] * 16 + 4]; return [p.x * 16, p.y * 16 - 9];`);
      const [x, y] = await J.naTela(wx, wy); await J.toque(x, y);
    },
    // cria uma conta descartável pela tela de entrada (login e senha sorteados, nunca mostrados) e espera o jogo abrir
    // 1.14: depois da conta vem o lobby; por padrão já toca em "Jogar" (o.lobby: para no lobby)
    async entrar(apelido = 'Teste', o = {}) {
      const login = 'teste_' + crypto.randomBytes(4).toString('hex'), senha = crypto.randomBytes(12).toString('base64url');
      await J.esperar(`__BWO.portao === 'conta'`);
      await J.avaliar(`if (__BWO.tela !== 'criar') [...document.querySelectorAll('#gC button')].find(b => b.textContent === 'Criar conta').click();
        const v = ${JSON.stringify([login, senha, apelido])}; document.querySelectorAll('#gC input').forEach((e, i) => { e.value = v[i]; e.dispatchEvent(new Event('input', { bubbles: true })); }); document.querySelector('#gC form').requestSubmit();`);
      await J.esperar('__BW.ses.online === true'); await J.esperar(`!document.querySelector('#painel').hidden`); await J.avaliar(`document.querySelector('#pB button').click()`); await dorme(200);
      if (o.antiga) return;   // página de antes da 1.14: não tem lobby, cai direto no jogo
      await J.esperar(`__BWO.portao === 'lobby'`); if (!o.lobby) { await J.avaliar(`document.querySelector('#lbJogar').click()`); await J.esperar('!__BWO.portao'); await dorme(150); }
    },
    // vai ao Laboratório, fala com o Jean e escolhe o inicial de número n; volta para a praça
    async inicial(n = 0, aoEscolher) {
      await J.avaliar(`await __BW.devSala('laboratorio'); __BW.devFalar('jean');`); await J.esperar(`!document.querySelector('#acao').hidden`); await J.avaliar(`document.querySelector('#acao').click()`);
      await J.esperar(`document.querySelectorAll('.inicial').length === 3`); await dorme(300); if (aoEscolher) await aoEscolher();
      await J.avaliar(`document.querySelectorAll('.inicial')[${n}].click()`); await J.esperar('__BW.jogador.time.length === 1'); await J.avaliar(`await __BW.devSala(null);`); await dorme(200);
    },
    // encosta no selvagem mais fraco à vista no Campo Florido e espera o menu da batalha
    async batalha() {
      await J.avaliar(`__BW.eu.x = 88 * 16; __BW.eu.y = 112 * 16; __BW.carencia = 0;`);
      await J.esperar('__BW.selvagens.length > 0', 20000);
      for (let i = 0; i < 40 && await J.avaliar(`return __BW.modo !== 'batalha'`); i++) { await J.avaliar(`const s = [...__BW.selvagens].sort((a, b) => (a.lv || 0) - (b.lv || 0))[0]; if (s) { __BW.eu.x = s.x; __BW.eu.y = s.y; __BW.carencia = 0; }`); await dorme(250); }
      await J.esperar(`__BW.modo === 'batalha' && !document.querySelector('#bMenu').classList.contains('off')`, 20000);
    },
    async fechar() { try { ws.close(); } catch (e) { /* já fechado */ } nav.kill(); srv.kill(); await dorme(400); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* o Windows às vezes segura o perfil; fica no temporário */ } },
  };
  await J.tamanho(largura, altura);
  return J;
}
