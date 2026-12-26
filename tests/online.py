# Teste de ponta a ponta do modo online: sobe o servidor de verdade (porta local, banco temporário) e abre dois navegadores.
# Uso: python3 tests/online.py   (precisa de `node tools/build.mjs` antes)
import os, subprocess, sys, time, secrets, tempfile, urllib.request
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTA = '8799'; BASE = f'http://127.0.0.1:{PORTA}'
tmp = tempfile.mkdtemp(prefix='bw-online-')
srv = subprocess.Popen(['node', 'server/iniciar.js'], cwd=RAIZ, env={**os.environ, 'LY_PORTA': PORTA, 'LY_BANCO': os.path.join(tmp, 't.db'), 'NODE_NO_WARNINGS': '1'}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
falhas, errs = [], []
def confere(nome, ok, info=''):
    print(('ok   ' if ok else 'FALHA ') + nome, info); (None if ok else falhas.append(nome))
try:
    for _ in range(50):
        try: urllib.request.urlopen(BASE + '/saude', timeout=1); break
        except Exception: time.sleep(0.2)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        def jogador(nome):
            ctx = b.new_context(viewport={'width': 900, 'height': 420}, bypass_csp=True); pg = ctx.new_page()   # o teste usa eval para inspecionar; a página real mantém a CSP
            pg.on('pageerror', lambda e: errs.append(nome + ': ' + str(e))); pg.on('console', lambda m: errs.append(nome + ': ' + m.text) if m.type == 'error' and '401' not in m.text and '400' not in m.text else None)
            pg.goto(BASE + '/?dev&novo'); pg.wait_for_function('globalThis.__BW && __BW.tempo > 0.3'); return pg
        def aba(pg, a): 
            if pg.evaluate("document.querySelector('#menu').hidden"): pg.click('#btMenu')
            pg.click(f'#menu [data-aba={a}]'); pg.wait_for_timeout(250)
        def criar(pg, login, apelido, senha):
            campos = pg.locator('#gC input'); campos.nth(0).fill(login); campos.nth(1).fill(senha); campos.nth(2).fill(apelido)   # a tela de conta abre sozinha, já em criar conta
            pg.click('#gC button.pri'); pg.wait_for_function('__BW.ses.online === true', timeout=8000); pg.wait_for_timeout(300)
        def bw(pg, js): return pg.evaluate(js)
        def luta(pg, n=900):
            for i in range(n):
                fim = pg.evaluate("""(() => { const p = document.querySelector('#painel'); if (__BW.modo !== 'batalha' && p.hidden) return true;
                    const b = !p.hidden ? document.querySelector('#pB button') || document.querySelector('#pC .linha:not(:disabled)') : document.querySelector('#bMenu:not(.off) .hab:not(:disabled)');
                    if (b) b.click(); else document.querySelector('#app').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return false; })()""")
                if fim: return True
                pg.wait_for_timeout(90)
            return False
        senhaA, senhaB = secrets.token_urlsafe(12), secrets.token_urlsafe(12)   # senhas descartáveis deste teste
        A, B = jogador('ana'), jogador('beto')
        confere('a primeira tela exige conta e abre em criar conta', A.locator('#portao:not([hidden]) input[type=password]').count() == 1 and A.locator('#gC button:has-text("Criar conta e jogar")').count() == 1 and A.locator('#gC button:has-text("Já tenho conta")').count() == 1 and not bw(A, '__BW.ses.online'))
        A.click('#gC button.pri'); A.wait_for_timeout(400); confere('criar sem dados mostra erro e não entra', A.locator('#gC .aviso').count() == 1 and not bw(A, '__BW.ses.online') and not bw(A, "document.querySelector('#portao').hidden"))
        criar(A, 'ana_teste', 'Ana', senhaA); criar(B, 'beto_teste', 'Beto', senhaB)
        confere('criar conta entra online com progresso novo no servidor', bw(A, "__BW.ses.online && __BW.jogador.time.length === 0 && __BW.jogador.itens.caixa_comum === 5"))
        confere('mostra o apelido com #0000 e o código de recuperação uma vez', bw(A, "document.querySelector('#portao').hidden") and A.locator('#pC p:has-text("Ana#")').count() == 1 and A.locator('#pC .codigo').count() == 1); A.screenshot(path='/tmp/bw/online-conta.png')
        A.click('#pB button'); B.click('#pB button'); A.wait_for_timeout(200)
        aba(A, 'on'); nomeA, nomeB = bw(A, "document.querySelector('#mLista p').textContent"), None
        confere('depois de anotado, o código não aparece mais', 'recupera' not in A.inner_text('#mLista').lower())
        confere('token da sessão guardado; senha nunca fica no navegador', bw(A, f"!!localStorage.getItem('lumorya-sessao') && !JSON.stringify(localStorage).includes({senhaA!r})"))
        A.click('#mFechar')
        # inicial pelo servidor
        for pg in (A, B):
            pg.evaluate("(async () => { await __BW.devSala('laboratorio'); __BW.devFalar('jean'); })()"); pg.wait_for_timeout(350); pg.click('#acao'); pg.wait_for_timeout(300); pg.click('.inicial'); pg.wait_for_timeout(500); pg.evaluate("__BW.devSala(null)"); pg.wait_for_timeout(300)   # o Jean atende dentro do Laboratório (fase 3)
        confere('inicial escolhido é gravado no servidor', bw(A, "__BW.jogador.time.length === 1 && __BW.jogador.time[0].sp === 'lumis'") and bw(B, "__BW.jogador.time.length === 1"))
        # recarregar: progresso volta do servidor, não do aparelho
        A.goto(BASE + '/?dev'); A.wait_for_function('globalThis.__BW && __BW.ses.online === true', timeout=8000)
        confere('recarregar reconecta sozinho e traz o progresso do servidor', bw(A, "__BW.jogador.time.length === 1 && __BW.jogador.conquistas.primeiro > 0"))
        # batalha no servidor
        A.evaluate("__BW.eu.x = 88 * 16; __BW.eu.y = 112 * 16"); A.wait_for_function("__BW.selvagens.length > 0", timeout=15000)
        A.evaluate("const s = __BW.selvagens[0]; __BW.eu.x = s.x; __BW.eu.y = s.y; __BW.carencia = 0"); A.wait_for_function("__BW.modo === 'batalha'", timeout=5000); A.wait_for_timeout(1500)
        confere('selvagem do servidor abre batalha', bw(A, "__BW.ses.b && __BW.ses.b.s.tipo === 'selvagem'"))
        luta(A); A.wait_for_timeout(300)
        confere('batalha resolvida no servidor termina e atualiza o progresso', bw(A, "__BW.modo === 'mundo' && (__BW.jogador.cont.vitorias === 1 || __BW.jogador.time[0].hp > 0)"), str(bw(A, "[__BW.modo, __BW.jogador.cont, __BW.jogador.caixotas]")))
        # mundo
        aba(A, 'on'); A.locator('#mLista label:has-text("Nome do mundo") input').fill('Ilha de Teste'); A.click('#mLista button:has-text("Criar mundo")'); A.wait_for_function("document.querySelector('#mLista').textContent.includes('Código de convite')", timeout=5000)
        codigo = bw(A, "document.querySelector('#mLista').textContent.match(/convite: ([0-9A-F]{6})/)[1]")
        aba(B, 'on'); B.locator('#mLista label:has-text("Código de convite") input').fill(codigo); B.click('#mLista button:has-text("Entrar com código")'); B.wait_for_function("document.querySelector('#mLista').textContent.includes('2/4')", timeout=5000)
        confere('criar mundo e entrar por código', True, codigo); A.click('#mFechar'); B.click('#mFechar')
        A.evaluate("__BW.eu.x = 88 * 16; __BW.eu.y = 86.5 * 16; __BW.selvagens.length = 0"); B.evaluate("__BW.eu.x = 90 * 16; __BW.eu.y = 86.5 * 16")
        A.keyboard.down('ArrowLeft'); A.wait_for_timeout(700); A.keyboard.up('ArrowLeft'); B.wait_for_timeout(800)
        vis = B.evaluate("(() => { const m = globalThis.__BWO.outros; const o = [...m.values()][0]; return o ? [m.size, Math.round(o.x), Math.round(o.y), o.nome] : null })()"); xa = bw(A, "Math.round(__BW.eu.x)")
        confere('cada um vê o outro andando no mesmo mundo', vis is not None and vis[0] == 1 and abs(vis[1] - xa) < 12 and vis[3].startswith('Ana#'), f'{vis} x {xa}'); B.screenshot(path='/tmp/bw/online-mundo.png')
        # amizade
        aba(B, 'on'); nomeB = bw(B, "document.querySelector('#mLista p').textContent")
        B.locator('#mDet label:has-text("Apelido completo") input').fill(nomeA); B.click('#mDet button:has-text("Buscar e pedir")'); B.wait_for_timeout(500)
        aba(A, 'on'); A.wait_for_timeout(300); A.click('#mDet .linha:has-text("quer ser seu amigo") button:has-text("Aceitar")'); A.wait_for_timeout(600); aba(A, 'on')
        confere('pedido de amizade chega, é aceito e mostra online', A.locator('#mDet .linha:has-text("Beto#") span:has-text("online")').count() == 1, nomeB)
        # duelo
        for pg, sps in ((A, "['lumis']"), (B, "['brotto']")): pass
        A.click('#mDet .linha:has-text("Beto#") button:has-text("Duelar")'); A.wait_for_timeout(300); A.click('#mFechar'); B.click('#mFechar')
        B.wait_for_function("!document.querySelector('#painel').hidden && document.querySelector('#pT').textContent.toLowerCase() === 'convite'", timeout=6000); B.click('#pB button >> nth=0')
        A.wait_for_function("__BW.modo === 'batalha'", timeout=6000); B.wait_for_function("__BW.modo === 'batalha'", timeout=6000); A.wait_for_timeout(1800); A.screenshot(path='/tmp/bw/online-duelo.png')
        confere('duelo abre para os dois; cada um vê o próprio time embaixo; sem item nem caixa', bw(A, "document.querySelector('#cMeu b').textContent") == 'Lumis' and bw(B, "document.querySelector('#cIni b').textContent") == 'Lumis' and A.locator('#bMenu .cx').is_disabled() and A.locator('#bMenu .acao:has-text("Item")').is_disabled())
        antes = [bw(pg, "JSON.stringify([__BW.jogador.time.map(m => [m.id, m.hp, m.lv, m.xp]), __BW.jogador.itens, __BW.jogador.caixotas])") for pg in (A, B)]
        fim = False
        for i in range(700):
            ea = luta(A, 1); eb = luta(B, 1)
            if ea and eb: fim = True; break
        A.wait_for_timeout(500)
        confere('duelo termina para os dois', fim and bw(A, "__BW.modo") == 'mundo' and bw(B, "__BW.modo") == 'mundo')
        depois = [bw(pg, "JSON.stringify([__BW.jogador.time.map(m => [m.id, m.hp, m.lv, m.xp]), __BW.jogador.itens, __BW.jogador.caixotas])") for pg in (A, B)]
        confere('duelo amistoso não muda time, itens nem Box Coins; a vitória é contada', antes == depois and (bw(A, "__BW.jogador.cont.pvp || 0") + bw(B, "__BW.jogador.cont.pvp || 0")) == 1, str([bw(A, "__BW.jogador.cont"), bw(B, "__BW.jogador.cont")]))
        # troca
        ida, idb = bw(A, "__BW.jogador.time[0].id"), bw(B, "__BW.jogador.time[0].id")
        aba(A, 'on'); A.click('#mDet .linha:has-text("Beto#") button:has-text("Trocar")'); A.wait_for_timeout(300); A.click('#mFechar')
        B.wait_for_function("!document.querySelector('#painel').hidden && document.querySelector('#pT').textContent.toLowerCase() === 'convite'", timeout=6000); B.click('#pB button >> nth=0')
        for pg in (A, B):
            pg.wait_for_function("document.querySelector('#pT').textContent.toLowerCase().startsWith('troca com')", timeout=6000); pg.click('#pB button:has-text("Escolher criatura")'); pg.wait_for_timeout(200); pg.click('#pC .linha >> nth=0'); pg.wait_for_timeout(500)
        A.screenshot(path='/tmp/bw/online-troca.png')
        confere('troca mostra as duas ofertas antes de confirmar', 'Lumis' in A.inner_text('#pC') and A.inner_text('#pC').count('nível') == 2, A.inner_text('#pC'))
        A.click('#pB button.pri'); A.wait_for_timeout(400)
        confere('uma confirmação só não troca nada', bw(A, "__BW.jogador.time[0].id") == ida and bw(B, "__BW.jogador.time[0].id") == idb)
        B.click('#pB button.pri'); A.wait_for_function(f"__BW.jogador.time[0].id === {idb!r}", timeout=6000); B.wait_for_function(f"__BW.jogador.time[0].id === {ida!r}", timeout=6000)
        confere('com as duas confirmações as criaturas trocam de dono e o painel fecha', bw(A, "document.querySelector('#painel').hidden && __BW.modo === 'mundo'") and bw(B, "document.querySelector('#painel').hidden"))
        # atualizações e sair
        aba(A, 'conf'); A.screenshot(path='/tmp/bw/online-config.png')
        confere('Config mostra versão instalada, versão do servidor e novidades', A.locator('#mDet .attrs b').count() == 3 and A.locator('#mDet li').count() >= 3 and A.locator('#mDet button:has-text("Verificar atualizações")').count() == 1)
        A.click('#mDet button:has-text("Verificar atualizações")'); A.wait_for_function("document.querySelector('#mDet').textContent.includes('mais recente')", timeout=6000)
        confere('verificar atualizações consulta o servidor', True)
        aba(A, 'on'); A.click('#mLista button:has-text("Sair da conta")'); A.wait_for_function('__BW.ses.online === false', timeout=6000)
        confere('sair volta para a tela de conta, em entrar, e apaga o token', bw(A, "localStorage.getItem('lumorya-sessao') === null && !document.querySelector('#portao').hidden && document.querySelector('#gC h2').textContent === 'Entrar'"))
        A.wait_for_timeout(300); campos = A.locator('#gC input'); campos.nth(0).fill('ana_teste'); campos.nth(1).fill(senhaA); A.click('#gC button.pri'); A.wait_for_function('__BW.ses.online === true', timeout=8000)
        confere('entrar de novo com ID e senha traz a criatura trocada', bw(A, "__BW.jogador.time[0].id") == idb)
        confere('sem erros no console', not errs, str(errs[:5]))
        b.close()
finally:
    srv.terminate()
print('FALHAS:', falhas); sys.exit(1 if falhas else 0)
