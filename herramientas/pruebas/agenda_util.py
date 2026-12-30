"""Ayudas comunes de las pruebas de la Agenda para tejedoras (sesión simulada, sin red hacia Supabase)."""
import json, os, time
from playwright.sync_api import sync_playwright
CHROMIUM = os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium')
BASE = os.environ.get('LR_BASE', 'http://localhost:8765')
SESION = json.dumps({'access_token': 'x', 'refresh_token': 'x', 'expires_at': int(time.time()) + 36000, 'expires_in': 36000, 'token_type': 'bearer',
                     'user': {'id': '00000000-0000-0000-0000-000000000001', 'email': 'a@b.co', 'aud': 'authenticated'}})
class Prueba:
    def __init__(s): s.bien = s.mal = 0
    def v(s, n, ok, d=''):
        print(('  ok   ' if ok else '  FALLA ') + n + ('' if ok else '  → ' + str(d))); s.bien += bool(ok); s.mal += (not ok)
    def fin(s):
        print('\n%d comprobaciones correctas, %d con falla.' % (s.bien, s.mal)); raise SystemExit(1 if s.mal else 0)
def contexto(b, ancho=1280, alto=900, datos=None, config_abierta=True, **kw):
    ctx = b.new_context(viewport={'width': ancho, 'height': alto}, **kw)
    if config_abierta: ctx.add_init_script("window.addEventListener('load', () => setTimeout(() => window.lrAgendaConfig && window.lrAgendaConfig.abrir(true), 30));")   # el panel de Configuración empieza cerrado; las pruebas de copias, nube, etc. lo necesitan abierto
    ctx.add_init_script("if (!localStorage.getItem('sb-ngjoognzvehwjtpqwrqe-auth-token')) localStorage.setItem('sb-ngjoognzvehwjtpqwrqe-auth-token', %s);"
                        "localStorage.setItem('lrAgendaAvance', '1');"
                        "if (!localStorage.getItem('lrConsent')) localStorage.setItem('lrConsent', JSON.stringify({v:1,a:false,t:Date.now()}));" % json.dumps(SESION))
    if datos is not None: ctx.add_init_script("if (!sessionStorage.getItem('lrPruebaInit')) { localStorage.setItem('rosinaAgenda', %s); sessionStorage.setItem('lrPruebaInit', '1'); }" % json.dumps(json.dumps(datos)))
    ctx.route('**/rest/v1/rpc/**', lambda r: r.fulfill(status=200, content_type='application/json', body='null' if 'agenda_nube' in r.request.url else '[]'))
    ctx.route('**/googletagmanager.com/**', lambda r: r.abort()); ctx.route('**/google.com/**', lambda r: r.abort())
    return ctx
def abrir(ctx, hoja='', espera=1500, config=True):
    pg = ctx.new_page(); pg.on('dialog', lambda d: d.accept()); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.goto(BASE + '/agenda-rosina.html' + ('#' + hoja if hoja else '')); pg.wait_for_timeout(espera)
    if config: pg.evaluate("window.lrAgendaConfig && window.lrAgendaConfig.abrir(true)")   # el panel de Configuración empieza cerrado; las pruebas de copias, nube, etc. lo necesitan abierto
    return pg

# Los dibujos viven en IndexedDB (3-nov-2026, js/agenda/dib-store.js): las pruebas los leen de ahí (esperan el guardado, que tarda ~300 ms).
DIB_IDB = """() => new Promise(res => { const r = indexedDB.open('lrAgendaDib'); r.onerror = () => res({}); r.onsuccess = () => { const db = r.result;
  if (!db.objectStoreNames.contains('dib')) return res({}); const st = db.transaction('dib').objectStore('dib'), o = {}; const c = st.openCursor();
  c.onsuccess = () => { const x = c.result; if (x) { o[x.key] = x.value; x.continue(); } else res(o); }; c.onerror = () => res(o); } })"""
def dib_idb(pg, esperar=600):
    pg.wait_for_timeout(esperar); return pg.evaluate(DIB_IDB)

def anotar(pg, tipo='i', mas=False):
    """Ventas y gastos (26-dic-2026): abre «Agregar venta o gasto», escoge Venta (i), Gasto (g) o Ahorro (a) y, si se pide, «Más datos»."""
    if not pg.is_visible('#fin-panel'): pg.click('#fin-agregar')
    pg.click('[data-fin-tipo="%s"]' % tipo)
    if mas and not pg.is_visible('#fin-extras'): pg.click('#fin-mas')
def frase(pg, texto):
    """Escribe una frase en «Prefiero escribirlo en una frase»."""
    if not pg.is_visible('#fin-panel'): pg.click('#fin-agregar')
    if not pg.is_visible('#fin-texto'): pg.click('#fin-natural summary')
    pg.fill('#fin-texto', texto); pg.press('#fin-texto', 'Enter'); pg.wait_for_timeout(400)
def filtros(pg):
    if not pg.is_visible('#fin-buscar'): pg.click('#fin-buscador summary')


def poner_abono(pg, n, v):
    """Escribe la casilla «Total abonado» como lo hace la agenda (desde el 30-dic-2026 no se escribe a mano: se anota en «Pagos de este pedido»)."""
    pg.evaluate("([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }", ['ag-p%d-abono' % n, v])
