/* Lee vueltas escritas a mano («(1 pb, 1 aum) ×6», «BLANCO 3 pb · NEGRO 2 pb») y revisa la cuenta.
   leerVuelta(texto, prev, color, buscar) -> {ops, col, n}; prev = puntos de la vuelta anterior (null en la V1).
   leerPatron(texto, color, buscar) -> [{ops, col, n}]; acepta «V5 a V7 (24): 24 pb» y tablas pegadas.
   Con filas = true lee tejido de ida y vuelta (F1 sobre cadenas) y geoFilas(res, hexDe) lo dibuja plano.
   buscar(nombre) -> identificador del color, o null. Navegador: window.LREscrito; node: module.exports. */
(function (raiz) {
  'use strict';
  var OPS = { pb: 'pb', sc: 'pb', aum: 'aum', aumento: 'aum', aumentos: 'aum', aumtres: 'aum3', dismtres: 'dism3', inc: 'aum', mpa: 'mpa', hdc: 'mpa', pa: 'pa', dc: 'pa', pad: 'pad', tr: 'pad', pd: 'pd', pat: 'pat', cruzado: 'cruz', cruzados: 'cruz', calado: 'hueco', calados: 'hueco', cangrejo: 'cang', cangrejos: 'cang', conpicot: 'picot', dismmpa: 'dism-mpa', dismpa: 'dism-pa', dismpad: 'dism-pad', aummpa: 'aum-mpa', aumpa: 'aum-pa', aumpad: 'aum-pad', salta: 'salta', deja: 'deja', cad: 'cad', cadena: 'cad', cadenas: 'cad', dism: 'dism', dim: 'dism', disminucion: 'dism', disminuciones: 'dism', dec: 'dism' };
  // Puntos con relieve y varios puntos en el mismo punto. limpiar() los deja como una sola palabra: «zrpinae» = piña de 5, «zjepa» = 5 pa en el mismo punto.
  function opDe(t) {
    if (OPS[t]) return OPS[t]; var m = /^zr(pina|puff|popcorn)([b-i]?)$/.exec(t), n = function (l) { return l.charCodeAt(0) - 96; };
    if (m) return m[1] + (m[2] ? n(m[2]) : ''); m = /^zj([b-i])(pb|mpa|pad|pa)$/.exec(t); if (!m) return null;
    var k = n(m[1]); return m[2] === 'pb' ? (k === 2 ? 'aum' : 'aum' + k) : 'aum' + (k === 2 ? '' : k) + '-' + m[2];
  }
  function letra(n) { n = +n; if (n < 2 || n > 9) throw new Error('En un mismo punto puedo dibujar de 2 a 9 puntos.'); return String.fromCharCode(96 + n); }
  var NOMBRE_R = { pina: 'pina', mota: 'pina', bobble: 'pina', garbanzo: 'pina', mb: 'pina', bob: 'pina', puff: 'puff', popcorn: 'popcorn', palomita: 'popcorn' };
  function relieves(t) { // «piña de 5 pa», «2 motas», «puff de 3», «abanico de 5 pa»
    return t.replace(/\b(?:puntos?\s+)?(pina|mota|bobble|garbanzo|puff|popcorn|palomita)s?\b(?:\s*(?:de\s+(\d)\b(?:\s*(?:pa|pb|mpa|pad|puntos?(?: altos?)?|lazadas?|hebras)\b)?|\(\s*(?:de\s+)?(\d)\s*(?:pa|mpa|pad|lazadas?)\s*\)))?/g, function (_, p, a, b) { a = a || b; return ' zr' + NOMBRE_R[p] + (a ? letra(a) : '') + ' '; })
      .replace(/\b(?:abanico|concha)s?\b(?:\s*(?:de\s+(\d)\s*(pa|mpa|pad)?\b|\(\s*(?:de\s+)?(\d)\s*(pa|mpa|pad)\s*\)))?/g, function (_, a, p, b, q) { a = a || b; if (!a) throw new Error('Di de cuántos puntos es el abanico, por ejemplo: 5 pa en el mismo punto.'); return ' zj' + letra(a) + (p || q || 'pa') + ' '; });
  }
  // Hebra: «en HT: 12 pb» vale para lo que sigue; «12 pb en HT» o «12 pb BLO», solo para lo que va justo antes.
  function hebras(t) {
    var re = /(?:\b(?:solo|solamente|tejiendo|tomando|en|por|las?)\s+)*(?:\b(ht|blo|hebras? (?:traseras?|de atras|posterior))\b|\b(hd|flo|hebras? (?:delanteras?|de adelante|frontal))\b|\b(?:(?:dos|ambas) hebras|hebra normal)\b)(?:\s+(?:solamente|unicamente|solo))?\s*[:.\-]?\s*/g;
    return t.replace(re, function (m, a, b, pos) {
      var antes = /[a-z)]/.test(t.slice(0, pos)), sigue = /^[\d(a-z\[]/.test(t.slice(pos + m.length)), k = a ? 't' : b ? 'd' : 'n';
      return ' zh' + k + (sigue || !antes ? '' : 'p') + ' ';
    });
  }
  // Relieve: el punto abraza por delante (RD) o por detrás (RT) el palito del punto de abajo. Se escribe igual que la hebra: «en RD: 12 pa» o «1 pa en RD».
  function postes(t) {
    return t.replace(/(?:\b(?:en|por)\s+)*\b(?:(rd|relieve\s+(?:por\s+)?(?:delante|adelante|el frente))|(rt|relieve\s+(?:por\s+)?(?:detras|atras)))\b\s*[:.]?\s*/g, function (m, a, b, pos) {
      var antes = /[a-z)]/.test(t.slice(0, pos)), sigue = /^[\d(a-z\[]/.test(t.slice(pos + m.length));
      return ' zh' + (a ? 'a' : 'r') + (sigue || !antes ? '' : 'p') + ' ';
    });
  }
  // Calado: «1 cad, salta 1» en medio de la vuelta. Al comienzo es la cadena de subir y no se toca.
  function calados(t) { return t.replace(/([a-z\d)]\s*[,;(]\s*|\(\s*)1\s*cad(?:enas?)?\s*,?\s*(?:y\s+)?salta(?:r)?\s*1\b(?:\s*(?:puntos?|pb|pa))?/gi, '$1 1 calado '); }
  function juntos(_, n, p) { if (n !== '2') throw new Error('De los puntos cerrados juntos puedo dibujar de a 2, por ejemplo: 2 pa juntos.'); return p === 'pb' ? ' 1 dism ' : ' 1 dism' + p + ' '; }
  var HEB = { zht: 'T', zhd: 'D', zhn: '', zhtp: 'T', zhdp: 'D', zhnp: '', zha: 'A', zhap: 'A', zhr: 'P', zhrp: 'P' };
  var OTROS = { mp: 1, corr: 1, ch: 1, picot: 1, picots: 1 };
  var sinTilde = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  // Patrones en inglés (abreviaturas de Estados Unidos) -> las nuestras
  var INGLES = /\b\d*(?:sc|hdc|inc|incdc|inchdc|inctr|invdec|dec|[fb]p(?:sc|hdc|dc|tr)|sl st|rnds?|rows?|rounds?)\b/i;
  var CAB_ING = /^\s*(?:(\d+)\s*(?:(?:[-–—]|to)\s*(\d+)\s*)?(?:rows?|rnds?|rounds?)|(?:rows?|rnds?|rounds?)\s*(\d+)\s*(?:(?:[-–—]|to)\s*(\d+))?)\s*[:.]?\s*/i;
  // Patrones en turco (x = pb, v = aumento, e = disminución, m = 3 juntos, w = 3 en uno, zn = cadena, cc = deslizado): se pasan al inglés.
  var TURCO = /\b(?:sh i[çc]|zn\b|ilmek|s[ıi]ra\b|\d+x\s*,\s*\d+[ve]\b|\(\d+x\s*,\s*\d*[ve]\))/i;
  function deTurco(t) {
    return t.replace(/\bsh i[çc](?:ine|erisine)\b/gi, 'into mr').replace(/\bher bir ilme[ğg]e 1v\b/gi, '1inc in each stitch')
      .replace(/\b(\d+)\s*zn\s*[-–,]?\s*(\d+)\s*(?:ilmek\s*)?atla/gi, '$1ch - skip $2').replace(/\b(\d+)\s*zn [üu]zerine\s*(\d+)x/gi, '$2sc').replace(/\b(\d+)\s*zn\b(?:\s*[çc]ek(?:elim)?)?(?:\s*2\s*\.?\s*den itibaren)?/gi, '$1ch ')
      .replace(/(\d+)x\s+(?:koldan|bacaktan)/gi, '$1sc with arm').replace(/\ba\.?\s*i\.?\s*(?=\d)/gi, 'iss ').replace(/\b\d+\s*s[ıi]ra(?: boyunca)?\s*(?=\d)/gi, '').replace(/\b(?:hdc|dc|tr)\s*\(?v\)?/gi, function (m) { return 'inc' + /[a-z]+(?=\(?v)/i.exec(m)[0]; })
      .replace(/ten rengine ge[çc]\w*/gi, 'switch to skin').replace(/siyah renge ge[çc]\w*/gi, 'switch to black').replace(/\b(?:olarak|daha [öo]relim)\b/gi, ' ')
      .replace(/(\d)x(?![a-zçğıöşü])/gi, '$1sc').replace(/(\d)v(?![a-zçğıöşü])/gi, '$1inc').replace(/(\d)e(?![a-zçğıöşü])/gi, '$1dec').replace(/(\d)cc\b/gi, '$1sl st');
  }
  // Mechones de una peluca: «15 times: make 41ch from the 2nd 40hdc», «4 kere 20 zn …», «15 mechones de 40». Devuelve «15 x 40, 6 x 9 | 13 x 42» y el texto sin esas líneas.
  function mechones(t) {
    var g = [[]], queda = [], L = String(t).split(/\r?\n/);
    L.forEach(function (l) {
      var m = /^\W*(\d+)\s*(?:times?|kere)\s*:?\s*(?:make\s*)?(\d+)\s*(?:ch|zn)\b(.*)$/i.exec(l), e = m ? null : /^\W*(\d+)\s*mechones?\s*(?:de|x)\s*(\d+)/i.exec(l), r = m || e ? null : /^\W*(\d+)\s*[-–]\s*(\d+)\s*:\s*(\d+)\s*zn\b.*2\s*\.?\s*den/i.exec(l);
      if (m) g[g.length - 1].push(m[1] + ' x ' + (m[2] - 1) + (/inc\s*\)\s*[*x]/i.test(m[3]) ? ' rizado' : '')); else if (e) g[g.length - 1].push(e[1] + ' x ' + e[2] + (/riz/i.test(l) ? ' rizado' : '')); else if (r) g[g.length - 1].push((r[2] - r[1] + 1) + ' x ' + (r[3] - 1));
      else if (g[g.length - 1].length && /\bmake\s*[12]\s*ch\b|otra capa/i.test(l)) g.push([]); else if (!g[0].length && !/hair strands|move to hair|tellerine|^\W*mechones\W*$/i.test(l)) queda.push(l);
    });
    g = g.filter(function (x) { return x.length; });
    return { mechones: g.map(function (x) { return x.join(', '); }).join(' | '), resto: g.length ? queda.join('\n') : String(t) };
  }
  // «7: 4sc,1w» (número y dos puntos), «1ch - skip 1 stitch» (ojal del ojo), «3sc with arm», «sc on 2ch», «(54sc)».
  function numerado(t) {
    if (TURCO.test(t)) t = deTurco(t);
    if ((t.match(/^\s*\d+(?:\s*[-–]\s*\d+)?\s*:/gm) || []).length < (/^\s*1\s*[-–]\s*\d+\s*:/m.test(t) ? 1 : 2) || !/\d\s*(?:sc|hdc|dc|inc)\b/i.test(t)) return t;
    var brazo = 0, tinte = '';
    return t.split(/\r?\n/).map(function (l) {
      l = l.replace(/^\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*:/, function (_, a, b) { return 'Rnd ' + a + (b ? '-' + b : '') + ': '; });
      // «Switch to skin color»: ese color sigue en las vueltas de abajo hasta el próximo cambio
      var cb = /(?:\bwith|\bsw?h?itc?h?h? to|\bchange to)\s+(?:the\s+)?([a-z]+)(?:\s+colou?r)?\s*[:.,–-]?\s*/i.exec(l); if (cb && /^Rnd/.test(l) && !/^(?:arms?|legs?|sleeves?|the|slst|sl)$/i.test(cb[1])) { tinte = cb[1].toLowerCase(); l = l.replace(cb[0], ' '); }
      if (tinte) l = l.replace(/^(Rnd [\d-]+:)\s*(?:[-–]\s*)?((?:blo|flo)\b)?\s*(\((\d+)\s*\w*\)\s*$)?/, function (_, a, b, c, n) { return a + ' ' + (b ? b + ' ' : '') + (n ? n + 'sc (' + n + ')' : ''); }).replace(/^Rnd [\d-]+:/, function (a) { return a + ' ' + tinte + ' '; });
      l = l.replace(/(\d+)\s*(?:sc|hdc|dc|sl\s?st|slst)\s*\)\s*$/i, '$1)').replace(/(\S)\((\d+)\)\s*$/, '$1 ($2)');
      l = l.replace(/^(Rnd [\d-]+:)\s*(?:\d+\s*rows?\s*)?\((\d+)\)\s*$/, '$1 $2sc ($2)').replace(/\b\d+\s*rows?\s*(?:of\s*)?(?=\d)/gi, '');
      l = l.replace(/(?:make\s*)?\b1\s*ch\s*[-–]?\s*skip\s*1\s*(?:st(?:itch)?)?\b/gi, '1sc').replace(/\b(\d+)\s*sc\s*[-–]?\s*on\s*(?:\d+\s*)?ch\b/gi, '$1sc').replace(/\b(?:make\s*)?(\d+)\s*ch\b(?:\s*from the 2nd)?\s*[-–:]*/gi, '$1ch, ');
      l = l.replace(/\bmr\b/gi, 'into mr').replace(/\b(?:into|in)\s+into\b/gi, 'into').replace(/\b(?:iss\.?|in same stitch)\s*(?=\d)/gi, '').replace(/\b(blo|flo)\b\s*(?:along)?/gi, '$1 ').replace(/\bnormal\b\s*(?:along)?/gi, ' ');
      l = l.replace(/\b(\d+)\s*w\b/gi, '$1 aumtres').replace(/\b(\d+)\s*m\b/gi, '$1 dismtres').replace(/\b1?\s*inc in(?:to)? each stitch\b/gi, 'inc').replace(/\bslst\b/gi, 'sl st').replace(/(\d)slst\b/gi, '$1 sl st');
      // brazo tejido con el cuerpo: primero se pasa por los dos a la vez y en la otra vuelta se rodea por fuera
      var br = 0; l = l.replace(/(\d+)\s*sc\s*(?:with|from|only from)\s*(?:the\s*)?(?:arm|sleeve)s?/gi, function (_, n) { n = +n; br = n; if (!brazo || n <= brazo || n > 3 * brazo) return n + 'sc'; var s = n - brazo, o = []; for (var i = 0; i < brazo; i++) o.push(s > brazo ? (i < s - brazo ? '1 aumtres' : '1inc') : (i % 2 === 0 && i / 2 < s) || (s > Math.ceil(brazo / 2) && i % 2 && (i - 1) / 2 < s - Math.ceil(brazo / 2)) ? '1inc' : '1sc'); return o.join(','); });
      brazo = br; return l;
    }).join('\n');
  }
  // Color escrito DESPUÉS de los puntos («2Sc (light green), 1Sc (green)»): se pasa adelante, como lo escribimos aquí.
  function coloresDespues(t) {
    var C = '(?:light|dark|navy)?[a-z]+', PT = '(?:sc|hdc|dc|inc|invdec|tr)';
    t = t.replace(/\b(light|dark|navy)\s+(green|blue|brown|pink|plum|gr[ae]y|orange|yellow|red)\b/gi, function (_, a, b) { return (a + b).toLowerCase(); });
    if (!new RegExp('\\d\\s*' + PT + '\\s*\\((?:light|dark|navy)?(?:green|blue|brown|pink|plum|gr[ae]y|orange|yellow|red|white|black)\\)', 'i').test(t)) return { t: t };
    t = t.replace(new RegExp('\\binc\\s*\\(\\s*1\\s*sc\\s*\\((' + C + ')\\)\\s*,\\s*1\\s*sc\\s*\\((' + C + ')\\)\\s*\\)', 'gi'), '1 inc (@$1 + @$2)')
      .replace(new RegExp('(\\d+\\s*' + PT + ')\\s*\\((' + C + ')\\)', 'gi'), '$2 $1')
      .replace(/\(\s*connect[^)]*\)/gi, '').replace(/\bcut\s+\w+\s+yarn,\s*continue\s+crocheting\s+with\s+(\w+)\s+one\s*,/gi, '$1 ');
    return { t: t, sigue: true };
  }
  function deIngles(t) {
    t = t.replace(/\(?\s*\b(?:(?:in|into|through|thru|working)\s+)*(?:the\s+)?(back|front) loops?(?: only)?\b\s*\)?/gi, function (_, a) { return /b/i.test(a[0]) ? ' HT ' : ' HD '; })
      .replace(/\(\s*(?:in\s+)?(blo|flo)\s*\)|\b(?:in\s+)?(blo|flo)\b/gi, function (_, a, b) { return /^b/i.test(a || b) ? ' HT ' : ' HD '; }).replace(/\b(?:in|through) both loops\b/gi, ' en las dos hebras ')
      .replace(/\b(\d)\s*-?\s*dc[\s-]+(bobble|popcorn|puff)s?\b(?:\s*st(?:itch(?:es)?|s)?\b)?/gi, function (_, n, p) { return ' zr' + NOMBRE_R[p.toLowerCase()] + letra(n) + ' '; })
      .replace(/\b(bobble|bob|mb|popcorn|puff)s?\b(?:\s*st(?:itch(?:es)?|s)?\b)?(?:\s*\(\s*(\d)\s*-?\s*(?:dc|hdc|loops?)\s*\))?/gi, function (_, p, n) { return ' zr' + NOMBRE_R[p.toLowerCase()] + (n ? letra(n) : '') + ' '; })
      .replace(/\bshells?\b(?:\s*\(\s*(\d)\s*-?\s*dc\s*\))?/gi, function (_, n) { return n ? ' zj' + letra(n) + 'pa ' : ' abanico '; })
      .replace(/\b(\d)\s*(hdc|dc|tr)\s+(?:all\s+)?in(?:to)?\s+(?:the\s+)?(?:same|one|next)\s+st(?:itch)?\b/gi, function (_, n, p) { return +n > 1 ? ' zj' + letra(n) + { hdc: 'mpa', dc: 'pa', tr: 'pad' }[p.toLowerCase()] + ' ' : _; });
    return t.replace(/\b(?:into|in|inside)?\s*(?:an?|the)?\s*(?:magic|amigurumi) (?:ring|circle|loop)\b/gi, ' ').replace(/(\d)ss\b/gi, '$1sc').replace(/\btr\s*(?:inv)?dec\b/gi, '1 dismtres').replace(/\bon (?:the )?\d+(?:st|nd|rd|th) st(?:itch(?:es)?)?\b/gi, ' ').replace(/\band (?:single )?crochet\b/gi, ' ').replace(/(\d)(sc|hdc|dc|tr|sl|inc|invdec|dec|ch|fp|bp)/gi, '$1 $2').replace(/\b(\d+)\s*(fp|bp)\s*(sc|hdc|dc|tr)\b/gi, function (_, n, a, p) { return n + ' ' + p + (/f/i.test(a) ? ' RD ' : ' RT '); }).replace(/,?\s*\d+\s*sc\s*\(\s*extra[^)]*\)/gi, ' ').replace(/\(\s*images?[^)]*\)/gi, ' ')
      .replace(/\(@(\w+) \+ @(\w+)\)/g, '{$1 + $2}').replace(/\((?![^)]*\b(?:sc|hdc|dc|tr|sl|inc\w*|invdec|dec)\b)[^)]*[a-z][^)]*\)/gi, ' ') // «(nose)» y otras notas
      .replace(/\bsc in each(?: sc| st(?:itch)?)?(?: around)?/gi, 'pb').replace(/\bin (?:a |the )?(?:magic|amigurumi) (?:circle|ring)|\b(?:in|into) mr\b/gi, ' ')
      .replace(/\bch (\d+)\b/gi, '$1 cad').replace(/(\d) ch\b/gi, '$1 cad')
      .replace(/\bskip (\d+)(?: st(?:itch(?:es)?|s)?)?/gi, 'salta $1,')
      .replace(/\brepeat (\d+) times?/gi, ' x $1').replace(/\)\s*\*?\s*(\d+)\s*t(?:imes)?\b/gi, ') x $1')
      .replace(/\binc\s*tr\b/gi, 'aumpad').replace(/\binc\s*hdc\b/gi, 'aummpa').replace(/\binc\s*dc\b/gi, 'aumpa').replace(/\binvdec\b/gi, 'dism')
      .replace(/\bsl(?: ?st)?\b/gi, 'pd').replace(/\bsts?\b/gi, ' ').replace(/\{/g, '(').replace(/\}/g, ')');
  }
  // Patrones en portugués («1 carr», «6AUM», «repetir 6 vezes», «no anel mágico»). Traduce todo el texto de una vez,
  // porque al copiar un PDF las notas entre paréntesis quedan partidas en varios renglones.
  var PORTUGUES = /\bcarr(?:eira)?s?\b|\banel\b|\bc[ií]rculo m[aá]gico|correntinha|\bpbx\b|\bvezes\b|em cada pb|\bponto baixo/i;
  function dePortugues(t) {
    var P = '(?:pbx|pb|sc|pad|pa|mpa|aum|dim|pd|cad|tr|dc)';
    return t.replace(/\(\s*\d+\s*carr\s*\)/gi, '').replace(/\(\s*vai\s+ficar\s+faltando[^)]*\)\s*-?\s*(\(\d+\))/gi, '$1, sl st')
      .replace(/\)\s*,?\s*(\d+)\s*x\b/gi, ') x $1').replace(/\bpb\s+em\s+toda\s+volta/gi, 'pb').replace(/\bno\s+am\b/gi, ' ')
      .replace(/^[ \t]*(?:imagem \d+|\d+|\S+\.com)[ \t]*$/gim, '')
      .replace(/^[ \t]*com[ \t]+(?:fios?[ \t]+)?(?:de[ \t]+)?(?!material|pontos)(?=[a-zà-ú]{4})/gim, 'with ')
      .replace(/,\s*\d+\s*pb\s*\(\s*pontos\s+adiciona[^)]*\)/gi, '') // puntadas de más para esconder el escalón: no cuentan
      .replace(/(\d+)\s*pb\s*\(\s*(\d+)\s+pontos\s+devem\s+ser\s+deixados[^)]*\)/gi, function (_, a, b) { return (+a + +b) + 'pb'; }) // el comienzo de la vuelta se corre
      .replace(new RegExp('\\((?![^)]*\\b\\d*' + P + '\\b)[^)]*[a-zà-ú][^)]*\\)', 'gi'), ' ')
      .replace(/\bpb\s+em\s+cada\s+(?:pb|sc|ponto)(?:\s+(?:da\s+carreira|em\s+torno))?(?:\s+de(?=\s*\())?/gi, 'pb')
      .replace(/\bn[oa]\s+(?:anel|c[ií]rculo)(?:\s+m[aá]gico)?/gi, ' ').replace(/\bn[ao]\s+(?:segunda|pr[oó]xima)\s+corr\w*/gi, ' ')
      .replace(/(\d)\s*corr(?:entinhas?|entes?)?\b/gi, '$1 cad').replace(/\b(?:pular|pule)\s*(\d+)(?:\s*pontos?)?/gi, 'salta $1')
      .replace(/\brepetir\s+(\d+)\s+vezes\b/gi, 'x $1').replace(/\bpa\s*aum\b/gi, '1 aumtres') // «Pa AUM»: la cuenta del patrón da 3 puntos en uno
      .replace(/(\(\d+\))\s*,?\s*pbx\b\.?/gi, '$1').replace(/\bmeio\s+ponto\s+alto\b/gi, 'mpa').replace(/pbx\b/gi, 'pd').replace(/(\d)sc\b/gi, '$1pb')
      .replace(/^[ \t]*(\d+)[ \t]*(?:[-–—]|a)?[ \t]*(\d+)?[ \t]*carr(?:eiras?)?\b\.?/gim, function (_, a, b) { return a + (b ? '-' + b : '') + ' rnd'; });
  }
  // Al copiar un PDF los números de vuelta pueden quedar juntos y el texto después: se vuelve a emparejar.
  function emparejar(lineas) {
    var out = [], i = 0, soloCab = function (l) { var m = CAB_ING.exec(l); return m && m[0].length === l.length; };
    lineas = lineas.map(function (l) { return l.trim(); }).filter(Boolean);
    while (i < lineas.length) {
      if (!soloCab(lineas[i]) || !soloCab(lineas[i + 1] || '')) { out.push(lineas[i++]); continue; }
      var cabs = [], g = []; while (i < lineas.length && soloCab(lineas[i])) cabs.push(lineas[i++]);
      while (i < lineas.length && cabs.length && !CAB_ING.test(lineas[i])) {
        var l = lineas[i++]; if (!g.length && !/^\(?\s*(?:(?:light|dark|navy)?(?:green|blue|brown|pink|plum|gr[ae]y|orange|yellow|red|white|black)\s+(?=\d))?\d*\s*(?:skip|sc|hdc|dc|tr|sl|inc|invdec|dec|pb|pad?\b|mpa|aum|dim|salta)/i.test(l)) { out.push(l); continue; }
        g.push(l); if (/\(\d+\)(?:\s*,?\s*sl)?\.?$/i.test(l)) { out.push(cabs.shift() + ' ' + g.join(' ')); g = []; }
      }
      out = out.concat(cabs.map(function (c) { return c + ' '; }));
    }
    return out;
  }
  function mismoPunto(_, n, p) { return p === 'pb' && n === '2' ? ' 1 aum ' : p === 'pb' && n === '3' ? ' 1 aumtres ' : ' zj' + letra(n) + p + ' '; }
  function limpiar(t) {
    return relieves(postes(hebras(calados(sinTilde(String(t).toLowerCase())))).replace(/puntos? bajos?/g, 'pb').replace(/\b(\d+)\s*(pb|mpa|pad|pa)\s+(?:cerrados\s+)?juntos\b/g, juntos).replace(/\b(\d+)\s*pa\s+cruzados?\b/g, function (_, n) { if (n > 1 && n % 2) throw new Error('Los pa cruzados van de a dos: escribe 1 cruzado por cada pareja.'); return ' ' + Math.max(1, n / 2) + ' cruzado '; }).replace(/\bpb con picot(?: de 3(?: cad(?:enas)?)?)?/g, 'conpicot').replace(/\b(?:pb|punto)s? cangrejos?\b/g, 'cangrejo').replace(/(\d+)\s*(pb|mpa|pad|pa) en (?:el mismo|un mismo|un solo) punto/g, mismoPunto)).replace(/\baum(?:entos?)? de 3\b/g, ' aumtres ').replace(/\b(?:dism|dim)(?:inucion(?:es)?)? de 3\b/g, ' dismtres ').replace(/\baum(?:entos?)? de (mpa|pad|pa)\b/g, ' aum$1 ').replace(/\b(?:dism|dim)(?:inucion(?:es)?)? de (mpa|pad|pa)\b/g, ' dism$1 ').replace(/\bsalta(?:r)?\s*(\d+)(?:\s*(?:pb|puntos?))?/g, ' $1 salta ').replace(/\bdeja(?:r)?\s*(\d+)(?:\s*(?:pb|puntos?))?(?:\s*sin tejer)?/g, ' $1 deja ').replace(/[×*]/g, ' x ').replace(/puntos? bajos?|p\.\s?b\./g, 'pb')
      .replace(/\ben (un |el )?(anillo magico|anillo|am)\b/g, ' ').replace(/\ben (cada punto|toda la vuelta|toda volta)\b/g, ' ')
      .replace(/\)\s*(\d+)\s*veces\b/g, ') x $1').replace(/\b(repetir|repite|veces)\b/g, ' ').replace(/(\d)([a-z])/g, '$1 $2').replace(/\bx(\d)/g, 'x $1').replace(/\[/g, '(').replace(/\]/g, ')');
  }
  var CAB_ES = /^\s*(?:v|vuelta|vta|r|carr|rnd|ronda|f|fila)\.?\s*(\d+)\s*(?:(?:-|–|—|a|al|hasta)\s*(?:v|r|f)?\s*(\d+))?\s*(?:\((\d+)\))?\s*[:.\-–]?\s*/i;
  // Quita «V5 (30):» del comienzo y el total del final; el total escrito se compara con la cuenta.
  function encabezado(t) {
    if (PORTUGUES.test(t)) t = dePortugues(t);
    var m = CAB_ES.exec(t);
    var o = { desde: null, hasta: null, total: null, resto: t };
    var en = m ? null : CAB_ING.exec(t);
    if (en) { o.desde = +(en[1] || en[3]); o.hasta = +(en[2] || en[4] || o.desde); o.resto = t.slice(en[0].length); }
    if (m) { o.desde = +m[1]; o.hasta = m[2] ? +m[2] : o.desde; o.total = m[3] ? +m[3] : null; o.resto = t.slice(m[0].length); }
    if (INGLES.test(o.resto)) o.resto = deIngles(o.resto.replace(/(\(\d+\))\s*,?\s*sl(?: ?st)?\.?\s*$/i, function (_, a) { o.fin = true; return a; }));
    var f = /(?:=\s*\(?(\d+)\)?\s*(?:pb|puntos|pts|sc|sts?)?|[\s\-–]\((\d+)\))\s*\.?\s*$/i.exec(o.resto);
    if (f) { o.total = +(f[1] || f[2]); o.resto = o.resto.slice(0, f.index); }
    return o;
  }
  // Quita de una fila las cadenas del comienzo y «1 cad y gira»; devuelve cuántas cadenas trae la F1.
  function sinCadenas(t, primera) {
    var cad = null; t = sinTilde(t.toLowerCase());
    t = t.replace(/\b(?:en|desde) la (?:segunda|2\s*[ªa]?|2da)\s*(?:cadena|cad)\b(?: desde (?:la|el) (?:aguja|gancho|ganchillo))?/g, ' ')
      .replace(/(\d+)\s*cad(?:enas?)?\b/g, function (m, n) { if (primera && cad === null) { cad = +n; return ' '; } if (n === '1') return ' '; return m; })
      .replace(/\b(?:gira(?:r)?(?: el tejido)?|de regreso|y)\b/g, ' ');
    return { cad: cad, t: t };
  }
  function leerVuelta(texto, prev, color, buscar, filas, op6) { // op6: { salta: puntos que se saltan antes, parcial: puede quedar parte de la vuelta sin tejer }
    op6 = op6 || {}; var enc = encabezado(String(texto)); if (op6.salta) enc.resto = 'salta ' + op6.salta + ', ' + enc.resto;
    var sc = filas ? sinCadenas(calados(enc.resto), prev == null) : null; if (sc) enc.resto = sc.t;
    // óvalo: «5 cad; 10 pb alrededor» teje por los dos lados de la cadena
    var ov = !filas && prev == null && /(\d+)\s*cad(?:enas?)?\b/i.exec(enc.resto);
    if (ov) {
      var suma = enc.total || 0; if (!suma) enc.resto.slice(ov.index + ov[0].length).replace(/(\d+)\s*(pb|aumtres|aum)/g, function (_, x, o) { suma += +x * (o === 'pb' ? 1 : o === 'aum' ? 2 : 3); });
      if (+ov[1] < 3 || suma < 2 * (+ov[1] - 1)) throw new Error('Alrededor de ' + ov[1] + ' cadenas van por lo menos ' + 2 * (+ov[1] - 1) + ' pb. Escríbelo así: 5 cad; 10 pb alrededor.');
      if (suma > 400) throw new Error('Son demasiados puntos.');
      var oo = [], oc = []; for (var z = 0; z < suma; z++) { oo.push('pb'); oc.push(color); }
      return { ops: oo, col: oc, n: suma, cad: +ov[1] };
    }
    var toks = limpiar(enc.resto).match(/\d+|[a-zñ][a-zñ0-9]*|[()+]/g) || [], p = 0;
    if (!toks.length) throw new Error('Escribe la vuelta, por ejemplo: 6 pb');
    function numero() { return /^\d+$/.test(toks[p] || '') ? +toks[p++] : null; }
    function colorDe(ps) {
      var n = ps.join(' '), id = buscar ? buscar(n) : n;
      if (/^picot/.test(ps[0])) throw new Error('El picot va encima de un punto: escribe 1 pb con picot. Cuenta como un punto.');
      if (OTROS[ps[0]]) throw new Error('Dibujo pb, mpa, pa, pad, pat, pd, aum, dism, piña, puff, popcorn, cruzado, calado, pb con picot y cangrejo; no «' + ps[0] + '».');
      if (!id) throw new Error('No entiendo «' + n + '». Si es un color, escríbelo como sale en la lista de hilos.');
      return id;
    }
    function palabras() { var a = []; while (p < toks.length && /^[a-zñ]/.test(toks[p]) && !opDe(toks[p]) && HEB[toks[p]] == null && toks[p] !== 'x') a.push(toks[p++]); return a; }
    function veces(k) { if (toks[p] === 'x') { p++; var v = numero(); if (!v) throw new Error('Después de la × falta el número de veces.'); return k * v; } return k; }
    function lista(dentro) {
      var out = [];
      while (p < toks.length) {
        var t = toks[p];
        if (t === ')') { if (!dentro) throw new Error('Sobra un paréntesis de cierre.'); return out; }
        if (HEB[t] != null) {
          p++; if (t.length === 3) { out.push({ hb: HEB[t] }); continue; }
          for (var u = out.length - 1; u >= 0 && (out[u].c || out[u].hb != null); u--); // «12 pb en HT»: vale para lo de justo antes
          if (u >= 0) out[u].h = HEB[t]; continue;
        }
        var k = numero(), dada = k !== null;
        if (dada && toks[p] === 'x' && toks[p + 1] === '(') p++; // «6 x (1 pb, 1 aum)»
        t = toks[p];
        if (t === '(') {
          p++; var g = lista(true); if (toks[p] !== ')') throw new Error('Falta cerrar un paréntesis.'); p++;
          var kv = veces(dada ? k : 1); if (kv > 400) throw new Error('Son demasiadas repeticiones.');
          out.push({ g: g, k: kv });
        } else if (opDe(t)) {
          p++; var op = opDe(t), dos = null;
          if (op === 'aum' && toks[p] === '(') { // aum (negro + blanco)
            var q = p; p++; var a = palabras();
            if (a.length && toks[p] === '+') { p++; var b = palabras(); if (toks[p] !== ')') throw new Error('Falta cerrar un paréntesis.'); p++; dos = [colorDe(a), colorDe(b)]; } else p = q;
          }
          var cu = veces(dada ? k : 1); if (cu > 400) throw new Error('Son demasiados puntos.');
          out.push({ op: op, k: cu, dos: dos, solo: !dada });
        } else if (dada && OTROS[t]) colorDe([t]);
        else if (dada) throw new Error('Después del ' + k + ' falta decir qué punto es (pb, aum o dism).');
        else {
          var w = palabras(); if (!w.length) throw new Error('No entiendo «' + t + '».');
          if (/^\d+$/.test(toks[p] || '') && buscar && (/^\d+$/.test(toks[p + 1] || '') || toks[p + 1] === '(') && buscar(w.join(' ') + ' ' + toks[p])) w.push(toks[p++]); // «naranja 150 6 pb»: el color lleva código
          out.push({ c: colorDe(w) });
        }
      }
      return out;
    }
    var arbol = lista(false), ops = [], col = [], heb = [], actH = '', act = color, usa = 0, resto = 0, ptos = arbol.filter(function (x) { return !x.c && x.hb == null; });
    var sola = ptos.length === 1 && ptos[0].solo && ptos[0].k === 1;
    if (op6.mide && sola) return { usa: null, n: null };
    if (ptos.length === 1 && (ptos[0].op === 'pb' || ptos[0].op === 'aum') && ptos[0].solo && ptos[0].k === 1 && prev) ptos[0].k = prev; // «pb» solo = toda la vuelta
    (function correr(l, fija) {
      l.forEach(function (x) {
        var i;
        if (x.c) act = x.c; else if (x.hb != null) actH = x.hb;
        else if (x.g) for (i = 0; i < x.k; i++) correr(x.g, x.h != null ? x.h : fija);
        else for (i = 0; i < x.k; i++) {
          if (ops.length > 1000) throw new Error('Son demasiados puntos.');
          if (x.op === 'deja') { resto++; usa++; continue; }
          if (resto) throw new Error('«Deja sin tejer» va al final de la vuelta.');
          if (x.op === 'cad') { if (filas) throw new Error('En las filas las cadenas solo van al comienzo.'); if (x.k === 1) continue; } // «1 cad» para subir no cuenta
          ops.push(x.op); heb.push(x.op === 'salta' || x.op === 'cad' ? '' : x.h != null ? x.h : fija != null ? fija : actH); usa += x.op === 'dism3' ? 3 : x.op === 'cruz' || x.op.indexOf('dism') === 0 ? 2 : x.op === 'cad' ? 0 : 1;
          if (x.op === 'salta') ; else if (x.dos) col.push(x.dos[0], x.dos[1]); else for (var y = 0, ny = +(/^aum(\d)/.exec(x.op) || [])[1] || (x.op.indexOf('aum') === 0 || x.op === 'cruz' ? 2 : 1); y < ny; y++) col.push(act);
        }
      });
    })(arbol);
    if (op6.mide) return { usa: usa, n: col.length }; // solo contar, sin comparar con la vuelta anterior
    if (!ops.length) throw new Error('Falta decir los puntos, por ejemplo: 6 pb');
    if (prev == null && filas) {
      if (sc.cad != null && sc.cad - 1 !== usa) throw new Error('Con ' + sc.cad + ' cadenas se tejen ' + (sc.cad - 1) + ' puntos (la primera cadena no se teje), y aquí usas ' + usa + '.');
    } else if (prev == null) {
      if (ops.some(function (o) { return !/^(pb|mpa|pma|pa)$/.test(o); })) throw new Error('La V1 es el anillo mágico: solo lleva puntos sencillos, por ejemplo 6 pb o 6 pa.');
      if (ops.length < 3) throw new Error('El anillo mágico necesita al menos 3 pb.');
    } else if (usa < prev && enc.fin && enc.total === col.length) { for (var q0 = usa; q0 < prev; q0++) ops.push('salta'); // última vuelta: el resto queda sin tejer
    } else if (usa < prev && op6.parcial && enc.total === col.length) { resto = prev - usa; // la vuelta siguiente salta esos puntos
    } else if (usa < prev) throw new Error('Te ' + (prev - usa === 1 ? 'falta 1 punto' : 'faltan ' + (prev - usa) + ' puntos') + ' por tejer: la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    else if (usa > prev) throw new Error('Te ' + (usa - prev === 1 ? 'pasaste por 1 punto' : 'pasaste por ' + (usa - prev) + ' puntos') + ': la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    if (col.length > 400) throw new Error('Quedan más de 400 puntos en la vuelta.');
    if (enc.total != null && enc.total !== col.length) throw new Error('Está escrito que quedan ' + enc.total + ' puntos, pero la cuenta da ' + col.length + '.');
    if (resto && filas) throw new Error('En las filas no se dejan puntos sin tejer.');
    var sale = { ops: ops, col: col, n: col.length }; if (resto) sale.resto = resto; if (heb.some(Boolean)) sale.heb = heb;
    return sale;
  }
  // ---------- todos los errores juntos, cada uno con su arreglo ----------
  function cabeza(t) { var m = CAB_ES.exec(t) || CAB_ING.exec(t); return m ? m[0] : ''; }
  var FIN_TOTAL = /(?:=\s*\(?\d+\)?\s*(?:pb|puntos|pts|sc|sts?)?|\s\(\d+\))\s*\.?\s*$/i;
  function partes(t) { var c = cabeza(t), m = t.slice(c.length), f = FIN_TOTAL.exec(m); return { c: c, m: f ? m.slice(0, f.index) : m, f: f ? f[0] : '' }; }
  function conTotal(x, n) { return x.c.replace(/\(\d+\)/, '(' + n + ')') + x.m + x.f.replace(/\d+/, n); }
  function corre(t, d) { // cambia el número de la vuelta: «V5 a V7» con d = 1 da «V6 a V8»
    var c = cabeza(t); return c.replace(/^(\D*)(\d+)(\s*(?:-|–|—|a|al|hasta|to)\s*(?:v|r|f)?\s*)?(\d+)?/i, function (_, a, x, b, y) { return a + (+x + d) + (b || '') + (y ? (b ? +y + d : y) : ''); }) + t.slice(c.length);
  }
  function casiIgual(a, b) { // una sola letra de más, de menos o cambiada
    if (a === b || Math.abs(a.length - b.length) > 1) return false; var i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
  }
  /* Busca cómo corregir un renglón. Prueba cambios pequeños (un número, un paréntesis, una letra, el total) y deja solo los que
     cuadran con la vuelta anterior. «seguro»: además da lo que dice el total escrito o lo que gasta la vuelta siguiente, y no hay
     otro cambio que también sirva. Si no hay con qué comparar queda como posible y no entra en «Arreglar todo». */
  function buscaArreglo(t, prev, total, sig, lee) { // lee(renglón, soloContar) -> {usa, n} o {n, ops}; lanza un error si no cuadra
    var x = partes(t), en = INGLES.test(x.m), van = {}, sale = [], m = x.m.replace(/[\s.;,]+$/, '');
    function mide(q) { try { return lee(x.c + q, true); } catch (e) { return null; } }
    function prueba(q) {
      var c = mide(q); if (!c) return; if (c.n == null) c.n = prev;
      var y = conTotal({ c: x.c, m: q, f: x.f }, c.n), r; if (van[y] || y === t) return; van[y] = 1;
      try { r = lee(y); } catch (e) { return; }
      if (q !== x.m && (total != null || sig != null) && r.n !== total && r.n !== sig) return; // corregir solo el total escrito siempre se puede ofrecer
      sale.push({ texto: y, n: r.n, ops: r.ops + '|' + r.col, seguro: total != null && q !== x.m ? r.n === total : sig != null && r.n === sig });
    }
    prueba(x.m);
    var c0 = mide(x.m);
    if (c0 && c0.usa != null && prev != null && c0.usa !== prev) {
      x.m.replace(/\d+/g, function (d, i) {
        var pon = function (v) { return x.m.slice(0, i) + v + x.m.slice(i + d.length); }, c1 = mide(pon(+d + 1)), b = c1 && c1.usa != null ? c1.usa - c0.usa : 0, v = +d + (prev - c0.usa) / b;
        if (b > 0 && v > 0 && v === Math.floor(v)) prueba(pon(v)); return d;
      });
      if (c0.usa < prev) prueba(m + ', ' + (prev - c0.usa) + (en ? ' sc' : ' pb'));
    } else if (!c0) {
      var ab = (m.match(/[(\[]/g) || []).length, ce = (m.match(/[)\]]/g) || []).length;
      if (ab === ce + 1) { m.replace(/\s*(?:[×*]|\bx)\s*\d+/gi, function (d, i) { prueba(m.slice(0, i) + ')' + m.slice(i)); return d; }); prueba(m + ')'); }
      if (ce === ab + 1) prueba('(' + m);
      m.replace(/[a-zñ]+/gi, function (d, i) { (en ? ['sc', 'inc', 'dec', 'hdc'] : ['pb', 'aum', 'dism', 'mpa', 'pa']).forEach(function (o) { if (casiIgual(d.toLowerCase(), o)) prueba(m.slice(0, i) + o + m.slice(i + d.length)); }); return d; });
      m.replace(/\d+(?=\s*(?:,|$))/g, function (d, i) { prueba(m.slice(0, i) + d + (en ? ' sc' : ' pb') + m.slice(i + d.length)); return d; });
    }
    if (!sale.length) return null;
    sale.sort(function (a, b) { return b.seguro - a.seguro; });
    var s0 = sale[0], otro = sale.some(function (o) { return o.seguro && String(o.ops) !== String(s0.ops); });
    return { texto: s0.texto, n: s0.n, seguro: s0.seguro && !otro };
  }
  /* Todos los errores de un patrón pegado: [{v, hasta, i, texto, dice, arreglo}], o [] si cuadra. `i` es el renglón del texto (desde 0).
     arreglo = {seguro, cambios: [{i, a}], antes, despues} o null si hay que corregirlo a mano. */
  function revisarPatron(texto, color, buscar, filas) {
    var L = String(texto).split(/\r?\n/), idx = [], av = [];
    L.forEach(function (l, i) { if (l.trim()) idx.push(i); });
    av.limpias = idx.map(function (i) { return L[i].trim(); });
    try { leerPatron(texto, color, buscar, filas, av); } catch (e) { av.push({ v: null, dice: e.message, arreglo: null }); }
    return av.map(function (a) {
      if (av.traducido) { a.i = null; a.arreglo = null; } else if (a.i != null) a.i = idx[a.i];
      if (a.arreglo) a.arreglo.cambios.forEach(function (c) { c.i = idx[c.i]; });
      return a;
    });
  }
  function arreglar(texto, arreglo) { var L = String(texto).split(/\r?\n/); arreglo.cambios.forEach(function (c) { L[c.i] = c.a; }); return L.join('\n'); }
  // Aplica los arreglos seguros uno por uno, mirando otra vez después de cada uno. Devuelve {texto, hechos}.
  function arreglarTodo(texto, color, buscar, filas) {
    for (var hechos = 0; hechos < 200; hechos++) {
      var a = revisarPatron(texto, color, buscar, filas).filter(function (x) { return x.arreglo && x.arreglo.seguro; })[0]; if (!a) break;
      texto = arreglar(texto, a.arreglo);
    }
    return { texto: texto, hechos: hechos };
  }
  function leerPatron(texto, color, buscar, filas, avisos) { // con `avisos` (lista) no se detiene en el primer error: los anota todos
    texto = numerado(String(texto)); if (PORTUGUES.test(texto)) texto = dePortugues(texto);
    var cd = coloresDespues(texto); texto = cd.t;
    var bloques = [], out = [], cadIni = 0, tinte = null;
    // «With yellow yarn», «Connect brown yarn», «Con hilo negro», «Cambia a negro»: color de las vueltas que siguen
    function colorEn(l) { var m = /(?:with|connect|(?:change|swi?th?c?h?) to(?: the)?|con hilo|cambia a|hilo)\s+([a-zñáéíóú]+)/i.exec(l); return m && buscar ? buscar(sinTilde(m[1].toLowerCase())) : null; }
    var lineas = emparejar(String(texto).split(/\r?\n/)); if (avisos) avisos.traducido = lineas.join('\n') !== avisos.limpias.join('\n');
    lineas.forEach(function (l, li) {
      if (!l.trim()) return;
      var ch = /^(?:ch\s*(\d+)|(\d+)\s*(?:ch|cad))\s*[.;,]?$/i.exec(l.trim()), cc = colorEn(l);
      if (ch && !bloques.length) { cadIni = +(ch[1] || ch[2]); return; }
      if (cc && !/\d\s*(?:pb|sc)/i.test(l)) { var sk = /(?:skip|salta)\s*(\d+)/i.exec(l), ub = bloques[bloques.length - 1]; if (ub) { ub.luego = cc; if (sk) ub.salta = +sk[1]; } else tinte = cc; return; } var e = encabezado(l);
      if (e.desde != null) bloques.push({ e: e, l: [l], i: li }); else if (bloques.length) bloques[bloques.length - 1].l.push(l);
    });
    if (!bloques.length) throw new Error('No encontré vueltas. Cada una empieza con V y su número, por ejemplo: V1 (6): 6 pb');
    var conF = /^\s*f/i.test(bloques[0].l[0]);
    if (conF && !filas) throw new Error('Este patrón va en filas (F1, F2…). Pégalo en una «Pieza en filas».');
    out.tiras = 0;
    var saltar = 0, corta = false;
    function cuenta(b, q) { // lo que gasta y deja un renglón, sin compararlo con nada; null si no se entiende
      for (var k = 1; b && k <= Math.min(6, b.l.length); k++) try { return leerVuelta(q || b.l.slice(0, k).join(' '), 99, 'x', function () { return 'x'; }, filas, { mide: true }); } catch (e) {}
      return null;
    }
    function numeroMalo(b, nb) { // la numeración se corre desde aquí hasta donde venía seguida
      var esp = out.length + 1, d = esp - b.e.desde, ant = bloques[nb - 1], rep = d > 0, cambios = [], h = b.e.hasta, u = cuenta(b), usa = u && u.usa, dejo = ant ? out[out.length - 1].n + (out[out.length - 1].resto || 0) : null, dice, quien = 'V' + b.e.desde;
      function va(arreglo) { avisos.push({ v: b.e.desde - (b.d || 0), hasta: b.e.hasta - (b.d || 0), i: b.i, texto: lineas[b.i], dice: dice, arreglo: arreglo }); }
      if (rep && b.e.desde === 1) { dice = 'Aquí empieza otra pieza. Pega una sola pieza a la vez: la otra va aparte.'; va(null); corta = true; return; }
      if (!rep && (!ant || (usa != null && usa !== dejo)) && b.e.desde <= 400) { // la cuenta tampoco sigue: falta una vuelta de verdad
        dice = !ant ? 'El patrón empieza en la ' + quien + ': falta el comienzo.' : (d === -1 ? 'Antes de esta falta la V' + esp : 'Antes de esta faltan las vueltas V' + esp + ' a V' + (b.e.desde - 1)) + ': la V' + out.length + ' deja ' + dejo + ' puntos y esta necesita ' + usa + '.';
        va(null); while (out.length < b.e.desde - 1) out.push({ ops: [], col: [], n: usa || 6 }); return;
      }
      dice = rep ? 'La ' + quien + ' está repetida: aquí va la V' + esp + '.' : 'Después de la V' + out.length + ' sigue la V' + esp + ', pero dice ' + quien + '. Mira si falta una vuelta o si es solo el número.';
      for (var j = nb; j < bloques.length; j++) { var o = bloques[j]; if (j > nb && o.e.desde !== h + 1) break; h = o.e.hasta; o.e.desde += d; o.e.hasta += d; o.l[0] = corre(o.l[0], d); o.d = (o.d || 0) + d; cambios.push({ i: o.i, a: o.l[0] }); }
      b.d -= d; b.e.desde -= d; b.e.hasta -= d; va({ seguro: rep && usa === dejo && partes(ant.l[0]).m.trim() !== partes(b.l[0]).m.trim(), cambios: cambios, antes: lineas[b.i], despues: b.l[0] }); b.d += d; b.e.desde += d; b.e.hasta += d;
    }
    function anota(b, nb, v, dice, parcial, saltar) { // apunta el error y dice con cuántos puntos seguir, para que uno solo no dañe todas las de arriba
      var ant = out[b.e.desde - 2], prev = ant ? ant.n + (ant.resto || 0) : null, sg = bloques[nb + 1], u = sg && sg.e.desde === b.e.hasta + 1 ? cuenta(sg) : null, usaSig = u ? u.usa : null, c = cuenta(b), a = null;
      var sigueAbajo = b.l.slice(1).some(function (l) { return /\d\s*(?:pb|aum|dism|mpa|pa|sc|inc|dec|hdc|dc)\b|\)\s*[x×*]/i.test(l); });
      if (!parcial && !saltar && !sigueAbajo && !(b.e.desde === 1 && cadIni)) a = buscaArreglo(b.l[0], prev, b.e.total, usaSig, function (t, solo) {
        if (solo) return leerVuelta(t, prev == null ? null : prev, 'x', buscar, filas, { mide: true });
        var p = prev, r; for (var k = b.e.desde; k <= b.e.hasta; k++) { r = leerVuelta(t, p, tinte || color, buscar, filas); p = r.n + (r.resto || 0); } return { n: p, ops: r.ops, col: r.col };
      });
      var d = b.d || 0, nuevo = a && corre(a.texto, -d); // el renglón conserva su número: ese error va aparte
      avisos.push({ v: b.e.desde - d, hasta: b.e.hasta - d, i: b.i, texto: lineas[b.i], dice: (v > b.e.desde ? 'En la V' + (v - d) + ': ' : '') + dice, arreglo: a && { seguro: a.seguro, cambios: [{ i: b.i, a: nuevo }], antes: lineas[b.i], despues: nuevo } });
      return a && a.seguro ? a.n : c && c.n != null && c.usa === prev ? c.n : usaSig != null ? usaSig : b.e.total != null ? b.e.total : a ? a.n : c && c.n != null ? c.n : prev || 6;
    }
    bloques.forEach(function (b, nb) {
      if (corta) return;
      var sig = bloques[nb + 1], parcial = !filas && (b.salta || (sig && /^\W*(?:skip|salta)/i.test(encabezado(sig.l.join(' ')).resto)));
      var nom = 'V' + b.e.desde, todo = b.l.join(' '), ti = filas && out.length && /(\d+)\s*cad/i.exec(todo);
      if (ti && +ti[1] > 1 && /\d\s*pd\b/i.test(todo)) { out.tiras = Math.min(120, +ti[1] - 1); return; } // la última fila con las tiras para amarrar
      if (out.tiras) throw new Error('Después de las tiras no puede haber más filas.');
      if (avisos && b.e.desde !== out.length + 1) { numeroMalo(b, nb); if (corta) return; }
      if (b.e.desde !== out.length + 1) throw new Error(b.e.desde <= out.length ? 'La ' + nom + ' está repetida. Pega una sola pieza a la vez.' : 'Después de la V' + out.length + ' sigue la V' + (out.length + 1) + ', pero encontré la ' + nom + '.');
      if (b.e.hasta < b.e.desde || b.e.hasta > 400) throw new Error('Revisa los números de vuelta de la ' + nom + '.');
      for (var v = b.e.desde; v <= b.e.hasta; v++) {
        var prev = out.length ? out[out.length - 1].n + (out[out.length - 1].resto || 0) : null, r = null, err = null;
        for (var k = 1; k <= Math.min(6, b.l.length) && !r; k++) { // una vuelta larga puede venir partida en varios renglones
          try { r = leerVuelta((v === 1 && cadIni && !filas ? 'V1: ' + cadIni + ' cad; ' + deIngles(b.l.slice(0, k).join(' ').replace(CAB_ING, '')) : b.l.slice(0, k).join(' ')), prev, tinte || color, buscar, filas, { salta: saltar, parcial: parcial && v === b.e.hasta }); } catch (e) { err = err || e; }
        }
        if (!r && avisos) { // se anota y se sigue con la próxima, como si esta ya estuviera corregida
          var n = anota(b, nb, v, err.message, parcial, saltar); while (out.length < b.e.hasta) out.push({ ops: [], col: [], n: n }); saltar = 0; break;
        }
        if (!r) throw new Error('V' + v + ': ' + err.message);
        out.push(r); saltar = 0; if (cd.sigue) tinte = r.col[r.col.length - 1]; // en esos patrones el color sigue hasta el próximo cambio
      }
      if (b.salta) saltar = b.salta;
      if (b.luego) tinte = b.luego;
    });
    return out;
  }
  // Pieza plana en filas: la derecha mira al frente. Las filas pares se tejen por el revés: van en sentido
  // contrario y por el frente se ve la V al revés. Cada punto se dibuja por las dos caras.
  function geoFilas(res, hexDe) {
    var w = res.anchoPunto, h = res.altoVuelta, g = Math.min(w, h) * 0.17, q = [], mx = 0, an = [], y = 0, prev = res.vueltas[0].n;
    function cara(p, c, v, i, reves) {
      [1, -1].forEach(function (s) {
        var o = p.map(function (a) { return [a[0], a[1], s * g]; });
        if ((s < 0) !== reves) o = [o[3], o[2], o[1], o[0]];
        q.push({ p: o, c: c, n: [0, 0, s], v: v, i: i, cara: s });
      });
    }
    res.vueltas.forEach(function (vu, k) {
      var n = vu.n, d = k % 2 ? 1 : -1, a = prev * w, b = n * w; // F1 de derecha a izquierda (tejedora diestra), F2 de regreso
      an.push({ r: a / 2, y: y });
      for (var i = 0; i < n; i++) {
        var t0 = i / n - 0.5, t1 = (i + 1) / n - 0.5; if (d < 0) { var t = -t0; t0 = -t1; t1 = t; }
        cara([[t0 * a, y], [t1 * a, y], [t1 * b, y + h], [t0 * b, y + h]], hexDe(vu.col[i]), vu.v, i, k % 2 === 1);
      }
      y += h; prev = n; mx = Math.max(mx, b / 2);
      if (vu.tira) [-1, 1].forEach(function (s) { // tiras: salen de las esquinas de arriba y caen a los lados
        var x = s * b / 2, yy = y - h / 2, al = h * 0.35, c = hexDe(vu.col[s < 0 ? n - 1 : 0]);
        var borde = function (j) { var g2 = -1.25 * Math.min(1, j / 9); return [Math.cos(g2), Math.sin(g2)]; };
        for (var j = 0; j < vu.tira; j++) {
          var u0 = borde(j), u1 = borde(j + 1), x2 = x + s * u0[0] * w, y2 = yy + u0[1] * w;
          cara([[x + s * u0[1] * al, yy - u0[0] * al], [x2 + s * u1[1] * al, y2 - u1[0] * al], [x2 - s * u1[1] * al, y2 + u1[0] * al], [x - s * u0[1] * al, yy + u0[0] * al]], c, vu.v, n + j, false);
          x = x2; yy = y2; mx = Math.max(mx, Math.abs(x));
        }
      });
    });
    an.push({ r: prev * w / 2, y: y });
    recostar(q);
    return { q: q, extras: [], alto: y, radio: mx, anillos: an, zonas: null, detalles: null };
  }
  function recostar(q) { // hacia atrás: así le da la luz y se ven los colores
    var se = Math.sin(0.7), co = Math.cos(0.7);
    q.forEach(function (c) { c.p = c.p.map(function (a) { return [a[0], a[1] * co + a[2] * se, a[2] * co - a[1] * se]; }); c.n = [0, c.n[2] * se, c.n[2] * co]; });
  }
  // Pieza con esquinas (cola en zigzag): un tubo aplanado de dos capas. Cada punto recuerda en qué lugar de la capa
  // quedó; saltar puntos angosta el tubo por ese lado y las cadenas lo alargan hacia donde iba el tejido.
  function geoEsquinas(res, hexDe, parada) {
    var w = res.anchoPunto, h = res.altoVuelta, g = Math.min(w, h) * 0.62, q = [], aro = [], filas = [], n0 = res.vueltas[0].n, i;
    function tramo(p, dir, lado, k, l) { // k puntos: la mitad de ida por una capa y la mitad de regreso por la otra
      var m = k / 2, x = function (s) { return p + dir * (s <= m ? s : k - s); };
      for (var j = 0; j < k; j++) l.push({ a: x(j), b: x(j + 1), ba: x(j), bb: x(j + 1), l: j + 0.5 < m ? lado : -lado });
    }
    tramo(0, 1, 1, n0, aro); filas.push(aro);
    for (var k = 1; k < res.vueltas.length; k++) {
      var vu = res.vueltas[k], nue = [], pos = 0, forma = false;
      for (i = 0; i < vu.ops.length; i++) {
        var op = vu.ops[i], s = aro[Math.min(pos, aro.length - 1)], t;
        if (op === 'salta') pos++;
        else if (op === 'cad') {
          var cu = 1; while (vu.ops[i + 1] === 'cad') { cu++; i++; }
          t = nue.length ? nue[nue.length - 1] : aro[aro.length - 1]; // salen por la orilla más cercana, hacia afuera (con cuentas impares el tejido puede ir medio punto pasado de la orilla)
          var eo = borde(aro), sd = t.b - eo[0] < eo[1] - t.b ? -1 : 1; tramo(sd < 0 ? eo[0] : eo[1], sd, sd, cu, nue);
        } else if (op.indexOf('dism') === 0) { if (op === 'dism3') pos++; t = aro[Math.min(pos + 1, aro.length - 1)]; nue.push({ a: s.a, b: t.b, ba: s.a, bb: t.b, l: s.l }); pos += 2; forma = true; }
        else {
          if (op === 'cruz') { var s2 = aro[Math.min(pos + 1, aro.length - 1)]; [s, s2].forEach(function (z) { nue.push({ a: z.a, b: z.b, ba: z.a, bb: z.b, l: z.l }); }); pos += 2; continue; }
          var c = +(/^aum(\d)/.exec(op) || [])[1] || (op.indexOf('aum') === 0 ? 2 : 1); if (c > 1) forma = true;
          for (var j = 0; j < c; j++) { var u0 = s.a + (s.b - s.a) * j / c, u1 = s.a + (s.b - s.a) * (j + 1) / c; nue.push({ a: u0, b: u1, ba: u0, bb: u1, l: s.l }); }
          pos++;
        }
      }
      if (forma) { var e = borde(nue), me = (e[0] + e[1]) / 2, z = nue.length / 2 / Math.max(e[1] - e[0], 0.5); nue.forEach(function (o) { o.a = me + (o.a - me) * z; o.b = me + (o.b - me) * z; }); }
      filas.push(nue); aro = aro.slice(pos).concat(nue);
    }
    function borde(l) { var a = Infinity, b = -Infinity; l.forEach(function (o) { a = Math.min(a, o.a, o.b); b = Math.max(b, o.a, o.b); }); return [a, b]; }
    var ext = filas.map(borde), fin = ext[ext.length - 1], cx = (fin[0] + fin[1]) / 2, y = 0, an = [{ r: 0, y: 0 }], rad = 0;
    function grueso(x, k) { // separación entre las dos capas en el borde de abajo de la vuelta k: cero en las orillas y donde se cose
      if (k <= 0 || k >= ext.length) return 0;
      var d = Math.min(x - ext[k - 1][0], ext[k - 1][1] - x, x - ext[k][0], ext[k][1] - x); return g * Math.sqrt(Math.max(0, Math.min(1, d / 1.5)));
    }
    filas.forEach(function (l, k) {
      var al = h * (res.vueltas[k].alto || 1), v = res.vueltas[k];
      l.forEach(function (o, i) {
        q.push({ p: [[(o.ba - cx) * w, y, o.l * grueso(o.ba, k)], [(o.bb - cx) * w, y, o.l * grueso(o.bb, k)], [(o.b - cx) * w, y + al, o.l * grueso(o.b, k + 1)], [(o.a - cx) * w, y + al, o.l * grueso(o.a, k + 1)]], c: hexDe(v.col[i]), n: [0, 0, o.l], v: v.v, i: i });
      });
      y += al; an.push({ r: (ext[k][1] - ext[k][0]) * w / 2, y: y }); rad = Math.max(rad, (ext[k][1] - ext[k][0]) * w / 2);
    });
    if (!parada) recostar(q);
    return { q: q, extras: [], alto: y, radio: rad, anillos: an, zonas: null, detalles: null };
  }
  var api = { mechones: mechones, geoEsquinas: geoEsquinas, geoFilas: geoFilas, leerVuelta: leerVuelta, leerPatron: leerPatron, revisarPatron: revisarPatron, arreglar: arreglar, arreglarTodo: arreglarTodo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LREscrito = api;
})(this);
