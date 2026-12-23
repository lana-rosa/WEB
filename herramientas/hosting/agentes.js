// Mismas funciones del Worker «lana-rosa-web-agentes» (respaldo exacto: respaldo-lana-rosa-web-agentes.js): tabla de /precios.html en vivo,
// páginas en Markdown para inteligencias artificiales, www → sin www y direcciones cortas (/about, /contact, /privacy, /pricing).
// Único cambio: donde pedía la página a GitHub con fetch(), ahora usa env.ORIGEN(), que la lee de los archivos (worker.js).
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/negotiation.js
var MARKDOWN_TYPES = /* @__PURE__ */ new Set(["text/markdown", "text/x-markdown"]);
function parseAccept(header) {
  return String(header || "").split(",").map((part) => {
    const [rawType, ...params] = part.split(";");
    const type = rawType.trim().toLowerCase();
    let q = 1;
    for (const param of params) {
      const [k, v] = param.split("=").map((s) => s && s.trim().toLowerCase());
      if (k === "q") {
        const n = Number(v);
        q = Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0;
      }
    }
    return { type, q };
  }).filter((entry) => entry.type);
}
__name(parseAccept, "parseAccept");
function prefersMarkdown(acceptHeader) {
  let markdownQ = -1;
  let htmlQ = -1;
  let textWildQ = -1;
  let anyQ = -1;
  for (const { type, q } of parseAccept(acceptHeader)) {
    if (MARKDOWN_TYPES.has(type))
      markdownQ = Math.max(markdownQ, q);
    else if (type === "text/html")
      htmlQ = Math.max(htmlQ, q);
    else if (type === "text/*")
      textWildQ = Math.max(textWildQ, q);
    else if (type === "*/*")
      anyQ = Math.max(anyQ, q);
  }
  if (markdownQ <= 0)
    return false;
  const effectiveHtmlQ = htmlQ >= 0 ? htmlQ : textWildQ >= 0 ? textWildQ : anyQ >= 0 ? anyQ : 0;
  return markdownQ >= effectiveHtmlQ;
}
__name(prefersMarkdown, "prefersMarkdown");

// src/markdown.js
var SKIP_TAGS = /* @__PURE__ */ new Set([
  "script",
  "style",
  "noscript",
  "template",
  "svg",
  "iframe",
  "canvas",
  "video",
  "audio",
  "form",
  "select",
  "textarea",
  "nav",
  "dialog"
]);
var BLOCK_TAGS = /* @__PURE__ */ new Set(["p", "section", "article", "aside", "figure", "figcaption", "address"]);
var LINE_TAGS = /* @__PURE__ */ new Set(["div", "dd", "dt", "button", "label"]);
var NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  times: "\xD7",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  laquo: "\xAB",
  raquo: "\xBB",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  copy: "\xA9",
  reg: "\xAE",
  middot: "\xB7",
  bull: "\u2022",
  rarr: "\u2192",
  larr: "\u2190",
  iexcl: "\xA1",
  iquest: "\xBF"
};
function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      try {
        return String.fromCodePoint(n);
      } catch {
        return match;
      }
    }
    const named = NAMED_ENTITIES[code.toLowerCase()];
    return named === void 0 ? match : named;
  });
}
__name(decodeEntities, "decodeEntities");
function absolutize(href, base) {
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
}
__name(absolutize, "absolutize");
function tidy(markdown) {
  return markdown.replace(/\u00a0/g, " ").split("\n").map((line) => line.replace(/[ \t]+$/g, "")).map((line) => /^[ \t]+(?:[-*] |\d+\. )/.test(line) ? line : line.replace(/^[ \t]+/, "")).join("\n").replace(/\[\s*\]\([^)]*\)/g, "").replace(/\[\s+/g, "[").replace(/\s+\]\(/g, "](").replace(/^\s*(?:[-*] |\d+\. )?[^\p{L}\p{N}\n]{1,3}\s*$/gmu, "").replace(/\*\*\s*\*\*/g, "").replace(/^(#{1,6}|[-*]|\d+\.|>)\s*$/gm, "").replace(/^(#{1,6} .*)\n(?!\n)/gm, "$1\n\n").replace(/\n{3,}/g, "\n\n").trim();
}
__name(tidy, "tidy");
async function htmlToMarkdown(response, pageUrl) {
  const bodyParts = [];
  const mainParts = [];
  const meta = { title: "", description: "", canonical: "", hasMain: false, h1Count: 0 };
  let skipDepth = 0;
  let mainDepth = 0;
  let inTitle = false;
  const lists = [];
  const links = [];
  let tableRow = null;
  let tableRowIndex = 0;
  let depth = 0;
  let bodyDepth = -1;
  const emit = /* @__PURE__ */ __name((text) => {
    if (skipDepth > 0 || !text)
      return;
    bodyParts.push(text);
    if (mainDepth > 0)
      mainParts.push(text);
  }, "emit");
  const handleElement = /* @__PURE__ */ __name((el) => {
    const tag = el.tagName;
    const closers = [];
    const onClose = /* @__PURE__ */ __name((fn) => closers.push(fn), "onClose");
    const isBodyChild = bodyDepth >= 0 && depth === bodyDepth + 1;
    if (tag === "body")
      bodyDepth = depth;
    depth += 1;
    onClose(() => {
      depth -= 1;
    });
    if (tag === "title") {
      inTitle = true;
      onClose(() => {
        inTitle = false;
      });
    } else if (tag === "meta" && (el.getAttribute("name") || "").toLowerCase() === "description") {
      meta.description = decodeEntities(el.getAttribute("content") || "").trim();
    } else if (tag === "link" && (el.getAttribute("rel") || "").toLowerCase() === "canonical") {
      meta.canonical = absolutize(el.getAttribute("href") || "", pageUrl) || "";
    }
    const isMainRegion = tag === "main" || el.getAttribute("role") === "main" || isBodyChild && tag === "footer";
    if (isMainRegion) {
      if (tag !== "footer")
        meta.hasMain = true;
      mainDepth += 1;
      onClose(() => {
        mainDepth -= 1;
      });
    }
    const skip = SKIP_TAGS.has(tag) || isBodyChild && tag === "header" || el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true";
    if (skip) {
      onClose(() => {
        skipDepth -= 1;
      });
    }
    const heading = /^h([1-6])$/.exec(tag);
    if (heading) {
      if (heading[1] === "1" && skipDepth === 0 && !skip)
        meta.h1Count += 1;
      emit(`

${"#".repeat(Number(heading[1]))} `);
      onClose(() => emit("\n\n"));
    } else if (BLOCK_TAGS.has(tag)) {
      emit("\n\n");
      onClose(() => emit("\n\n"));
    } else if (LINE_TAGS.has(tag)) {
      emit("\n");
      onClose(() => emit("\n"));
    } else if (tag === "summary") {
      emit("\n\n**");
      onClose(() => emit("**\n\n"));
    } else if (tag === "blockquote") {
      emit("\n\n> ");
      onClose(() => emit("\n\n"));
    } else if (tag === "br") {
      emit("\n");
    } else if (tag === "hr") {
      emit("\n\n---\n\n");
    } else if (tag === "strong" || tag === "b") {
      emit("**");
      onClose(() => emit("**"));
    } else if (tag === "ul" || tag === "ol") {
      lists.push({ ordered: tag === "ol", count: 0 });
      emit("\n");
      onClose(() => {
        lists.pop();
        emit("\n\n");
      });
    } else if (tag === "li") {
      const list = lists[lists.length - 1];
      const indent = "  ".repeat(Math.max(lists.length - 1, 0));
      let marker = "- ";
      if (list && list.ordered) {
        list.count += 1;
        marker = `${list.count}. `;
      }
      emit(`
${indent}${marker}`);
    } else if (tag === "a") {
      const href = el.getAttribute("href") || "";
      const url = !href || /^(javascript:|#)/i.test(href) ? null : absolutize(href, pageUrl);
      links.push(url);
      if (url)
        emit("[");
      onClose(() => {
        const target = links.pop();
        if (target)
          emit(`](${target})`);
      });
    } else if (tag === "img") {
      const alt = decodeEntities(el.getAttribute("alt") || "").trim().replace(/[[\]]/g, "");
      const src = absolutize(el.getAttribute("src") || "", pageUrl);
      if (alt && src) {
        emit(links.some(Boolean) ? `![${alt}](${src})` : `

![${alt}](${src})

`);
      }
    } else if (tag === "table") {
      tableRowIndex = 0;
      emit("\n\n");
      onClose(() => emit("\n\n"));
    } else if (tag === "tr") {
      tableRow = [];
      emit("\n|");
      onClose(() => {
        if (tableRowIndex === 0 && tableRow)
          emit(`
|${tableRow.map(() => " --- |").join("")}`);
        tableRowIndex += 1;
        tableRow = null;
      });
    } else if (tag === "td" || tag === "th") {
      if (tableRow)
        tableRow.push(1);
      emit(" ");
      onClose(() => emit(" |"));
    }
    if (skip)
      skipDepth += 1;
    const runClosers = /* @__PURE__ */ __name(() => {
      for (let i = closers.length - 1; i >= 0; i -= 1)
        closers[i]();
    }, "runClosers");
    if (!closers.length)
      return;
    try {
      el.onEndTag(runClosers);
    } catch {
      runClosers();
    }
  }, "handleElement");
  const rewriter = new HTMLRewriter().on("*", { element(el) {
    handleElement(el);
  } }).onDocument({
    text(chunk) {
      const text = chunk.text;
      if (!text)
        return;
      if (inTitle) {
        meta.title += decodeEntities(text);
        return;
      }
      emit(decodeEntities(text).replace(/\s+/g, " "));
    }
  });
  await rewriter.transform(response).arrayBuffer();
  const title = meta.title.replace(/\s+/g, " ").trim();
  let content = tidy((meta.hasMain ? mainParts : bodyParts).join(""));
  if (meta.h1Count === 0 && title)
    content = `# ${title}

${content}`;
  if (meta.description) {
    content = content.replace(/^(# .*)$/m, `$1

> ${meta.description}`);
  }
  return { markdown: `${content}
`, title, description: meta.description, canonical: meta.canonical };
}
__name(htmlToMarkdown, "htmlToMarkdown");

// src/precios.js
var CACHE_KEY = "https://lanarosacrochet.com/__cache/precios-tienda-v1";
var CACHE_SECONDS = 600;
var PAGE_URL = "https://lanarosacrochet.com/precios.html";
var escapeHtml = /* @__PURE__ */ __name((value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "escapeHtml");
var formatoCOP = /* @__PURE__ */ __name((n) => `$${Math.round(Number(n)).toLocaleString("es-CO").replace(/,/g, ".")} COP`, "formatoCOP");
async function obtenerProductos(env, ctx) {
  if (!env || !env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY)
    return null;
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (cache) {
    const hit = await cache.match(CACHE_KEY);
    if (hit)
      return hit.json();
  }
  try {
    const res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/obtener_tienda_web`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json"
      },
      body: "{}"
    });
    if (!res.ok)
      return null;
    const data = await res.json();
    if (!Array.isArray(data))
      return null;
    const productos = data.filter((p) => p && p.nombre && Number(p.precio) > 0).map((p) => ({
      nombre: String(p.nombre),
      precio: Number(p.precio),
      categoria: p.categoria_web || "Otros",
      disponible: Boolean(p.disponible_web),
      tiempo: p.tiempo_elaboracion || ""
    }));
    if (cache) {
      const stored = new Response(JSON.stringify(productos), {
        headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${CACHE_SECONDS}` }
      });
      const put = cache.put(CACHE_KEY, stored);
      if (ctx && ctx.waitUntil)
        ctx.waitUntil(put);
      else
        await put;
    }
    return productos;
  } catch {
    return null;
  }
}
__name(obtenerProductos, "obtenerProductos");
function resumenPorCategoria(productos) {
  const grupos = /* @__PURE__ */ new Map();
  for (const p of productos) {
    if (!grupos.has(p.categoria))
      grupos.set(p.categoria, []);
    grupos.get(p.categoria).push(p);
  }
  return [...grupos.entries()].map(([categoria, items]) => ({
    categoria,
    cantidad: items.length,
    desde: Math.min(...items.map((i) => i.precio)),
    hasta: Math.max(...items.map((i) => i.precio)),
    items: [...items].sort((a, b) => a.precio - b.precio || a.nombre.localeCompare(b.nombre, "es"))
  }));
}
__name(resumenPorCategoria, "resumenPorCategoria");
function tablaPreciosHtml(productos) {
  const resumen = resumenPorCategoria(productos);
  const filas = resumen.map((g) => `<tr><td>${escapeHtml(g.categoria)}</td><td>${g.cantidad}</td><td class="valor">${g.desde === g.hasta ? formatoCOP(g.desde) : `${formatoCOP(g.desde)} \u2013 ${formatoCOP(g.hasta)}`}</td></tr>`).join("");
  const detalle = resumen.map((g) => `<h3>${escapeHtml(g.categoria)}</h3><div class="tabla-precios-envoltura"><table class="tabla-precios"><thead><tr><th>Pieza</th><th>Estado</th><th>Precio</th></tr></thead><tbody>${g.items.map((i) => `<tr><td>${escapeHtml(i.nombre)}</td><td>${i.disponible ? "Disponible" : "Bajo pedido"}</td><td class="valor">${formatoCOP(i.precio)}</td></tr>`).join("")}</tbody></table></div>`).join("");
  return `<p>Precio fijo por pieza, tejida a mano. Precios actualizados desde nuestro inventario; puedes comprar en la <a href="tienda.html">tienda</a>.</p>
<div class="tabla-precios-envoltura"><table class="tabla-precios"><thead><tr><th>Categor\xEDa</th><th>Piezas</th><th>Precio</th></tr></thead><tbody>${filas}</tbody></table></div>
<details class="lista-completa"><summary>Ver el precio de cada pieza (${productos.length})</summary>${detalle}</details>
<p class="nota-precios">Env\xEDo no incluido. Las piezas "bajo pedido" se tejen cuando confirmas tu compra.</p>`;
}
__name(tablaPreciosHtml, "tablaPreciosHtml");
function jsonLdProductos(productos) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${PAGE_URL}#piezas-tienda`,
    name: "Precios de las piezas de la tienda Lana Rosa Crochet",
    url: PAGE_URL,
    numberOfItems: productos.length,
    itemListElement: productos.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: p.nombre,
        category: p.categoria,
        brand: { "@type": "Brand", name: "Lana Rosa Crochet" },
        offers: {
          "@type": "Offer",
          price: String(p.precio),
          priceCurrency: "COP",
          availability: p.disponible ? "https://schema.org/InStock" : "https://schema.org/MadeToOrder",
          url: "https://lanarosacrochet.com/tienda.html",
          seller: { "@id": "https://lanarosacrochet.com/#organizacion" }
        }
      }
    }))
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}<\/script>`;
}
__name(jsonLdProductos, "jsonLdProductos");
async function conPreciosEnVivo(response, env, ctx) {
  const productos = await obtenerProductos(env, ctx);
  if (!productos || productos.length === 0)
    return response;
  return new HTMLRewriter().on("#precios-catalogo", { element(el) {
    el.setInnerContent(tablaPreciosHtml(productos), { html: true });
  } }).on("head", { element(el) {
    el.append(jsonLdProductos(productos), { html: true });
  } }).transform(response);
}
__name(conPreciosEnVivo, "conPreciosEnVivo");

// src/index.js
var ALIAS = {
  "/about": "/sobre-nosotras.html",
  "/contact": "/contacto.html",
  "/privacy": "/politicas.html",
  "/pricing": "/precios.html"
};
var PAGINA_PRECIOS = "/precios.html";
var MARKDOWN_TYPE = "text/markdown; charset=utf-8";
function conCanonicalAlias(response, aliasUrl) {
  return new HTMLRewriter().on('link[rel="canonical"]', { element(el) {
    el.setAttribute("href", aliasUrl);
  } }).on('meta[property="og:url"]', { element(el) {
    el.setAttribute("content", aliasUrl);
  } }).transform(response);
}
__name(conCanonicalAlias, "conCanonicalAlias");
function canonicalOrigin(env) {
  return env && env.CANONICAL_ORIGIN || "https://lanarosacrochet.com";
}
__name(canonicalOrigin, "canonicalOrigin");
function isDocumentPath(pathname) {
  if (pathname.endsWith("/") || pathname.endsWith(".html"))
    return true;
  const last = pathname.split("/").pop() || "";
  return !last.includes(".");
}
__name(isDocumentPath, "isDocumentPath");
function markdownPathFor(pathname) {
  if (pathname.endsWith("/"))
    return `${pathname}index.html.md`;
  if (pathname.endsWith(".html"))
    return `${pathname}.md`;
  return `${pathname}.html.md`;
}
__name(markdownPathFor, "markdownPathFor");
function appendVary(headers, value) {
  const current = headers.get("Vary");
  if (!current) {
    headers.set("Vary", value);
    return;
  }
  const parts = current.split(",").map((p) => p.trim().toLowerCase());
  if (parts.includes("*") || parts.includes(value.toLowerCase()))
    return;
  headers.set("Vary", `${current}, ${value}`);
}
__name(appendVary, "appendVary");
function withVaryAccept(response) {
  const res = new Response(response.body, response);
  appendVary(res.headers, "Accept");
  return res;
}
__name(withVaryAccept, "withVaryAccept");
function markdownResponse(body, status, request, { canonical } = {}) {
  const headers = new Headers({
    "Content-Type": MARKDOWN_TYPE,
    Vary: "Accept",
    "Cache-Control": status === 200 ? "public, max-age=300" : "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  if (canonical)
    headers.set("Link", `<${canonical}>; rel="canonical"`);
  return new Response(request.method === "HEAD" ? null : body, { status, headers });
}
__name(markdownResponse, "markdownResponse");
function notFoundMarkdown(pathname, env) {
  const origin = canonicalOrigin(env);
  return [
    "# P\xE1gina no encontrada (404)",
    "",
    `La ruta \`${pathname}\` no existe en lanarosacrochet.com. Puede que la p\xE1gina se haya movido o que la direcci\xF3n tenga un error.`,
    "",
    "Para encontrar lo que buscas:",
    "",
    `- [Inicio de Lana Rosa Crochet](${origin}/)`,
    `- [\xCDndice para agentes (llms.txt)](${origin}/llms.txt)`,
    `- [Mapa del sitio (sitemap.xml)](${origin}/sitemap.xml)`,
    `- [Preguntas frecuentes](${origin}/preguntas-frecuentes.html)`,
    "",
    "Contacto directo: WhatsApp +57 320 507 2801 \xB7 contacto@lanarosacrochet.com",
    ""
  ].join("\n");
}
__name(notFoundMarkdown, "notFoundMarkdown");
function isHtmlResponse(response) {
  return (response.headers.get("Content-Type") || "").toLowerCase().includes("text/html");
}
__name(isHtmlResponse, "isHtmlResponse");
async function serveMarkdown(request, url, env, ctx, aliasUrl) {
  const canonicalHtml = aliasUrl || `${canonicalOrigin(env)}${url.pathname}`;
  const override = await env.ORIGEN(new URL(markdownPathFor(url.pathname), url).toString(), {
    headers: { Accept: "text/markdown, text/plain;q=0.9, */*;q=0.1" }
  });
  if (override.ok) {
    return markdownResponse(await override.text(), 200, request, { canonical: canonicalHtml });
  }
  let html = await env.ORIGEN(url.toString(), { headers: { Accept: "text/html" } });
  if (html.status === 404) {
    return markdownResponse(notFoundMarkdown(url.pathname, env), 404, request);
  }
  if (!html.ok || !isHtmlResponse(html))
    return withVaryAccept(html);
  if (url.pathname === PAGINA_PRECIOS)
    html = await conPreciosEnVivo(html, env, ctx);
  const { markdown, canonical } = await htmlToMarkdown(html, html.url || url.toString());
  return markdownResponse(markdown, 200, request, { canonical: aliasUrl || canonical || canonicalHtml });
}
__name(serveMarkdown, "serveMarkdown");
var src_default = {
  async fetch(incoming, env, ctx) {
    let request = incoming;
    let url = new URL(request.url);
    const canonical = new URL(canonicalOrigin(env));
    if (url.hostname === `www.${canonical.hostname}`) {
      const target = new URL(url.pathname + url.search, canonical);
      return new Response(null, {
        status: 301,
        headers: { Location: target.toString(), Vary: "Accept" }
      });
    }
    const aliasPath = url.pathname.replace(/\/+$/, "") || "/";
    const alias = ALIAS[aliasPath];
    const aliasUrl = alias ? `${canonicalOrigin(env)}${aliasPath}` : null;
    if (alias) {
      url = new URL(alias + url.search, url);
      request = new Request(url.toString(), request);
    }
    if (request.method !== "GET" && request.method !== "HEAD")
      return env.ORIGEN(request);
    const wantsMarkdown = prefersMarkdown(request.headers.get("Accept"));
    if (wantsMarkdown && isDocumentPath(url.pathname)) {
      return serveMarkdown(request, url, env, ctx, aliasUrl);
    }
    let response = await env.ORIGEN(request);
    if (aliasUrl && response.ok && isHtmlResponse(response))
      response = conCanonicalAlias(response, aliasUrl);
    if (wantsMarkdown && response.status === 404) {
      return markdownResponse(notFoundMarkdown(url.pathname, env), 404, request);
    }
    if (url.pathname.endsWith(".md") && response.ok) {
      const res = new Response(response.body, response);
      res.headers.set("Content-Type", MARKDOWN_TYPE);
      appendVary(res.headers, "Accept");
      return res;
    }
    if (url.pathname === PAGINA_PRECIOS && response.ok && isHtmlResponse(response)) {
      return withVaryAccept(await conPreciosEnVivo(response, env, ctx));
    }
    if (isDocumentPath(url.pathname) || response.status === 404)
      return withVaryAccept(response);
    return response;
  }
};
export {
  ALIAS,
  src_default as default,
  isDocumentPath,
  markdownPathFor,
  notFoundMarkdown
};
