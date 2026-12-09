// Página principal do Hub E3 Company (dist/index.html).
// Funciona como um app: menu lateral fixo e uma tela por área (Início, Aprender, Produtos, Comercial, Biblioteca),
// trocadas pelo endereço (#/produtos, #/produtos/assessoria...). O visual segue o deck de onboarding.
// Os dados (produtos, propostas, trilhas...) continuam no build.mjs; aqui fica só a apresentação.

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");

const NAV_ICONS = {
  inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  aprender: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  produtos: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><line x1="12" y1="13" x2="12" y2="21"/>',
  comercial: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  trafego: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
  biblioteca: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M19 17v4H6"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
};
const svg = (paths, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';

/* Em que etapa da vida do cliente cada material é usado. */
const STAGES = [
  { id: "venda", n: "01", t: "Venda", s: "Proposta apresentada na reunião" },
  { id: "onb", n: "02", t: "Onboarding e diagnóstico", s: "Kickoff, coleta e diagnóstico" },
  { id: "entrega", n: "03", t: "Entrega", s: "Escopo, rotina e acompanhamento" },
  { id: "off", n: "04", t: "Encerramento", s: "Resultado do período" },
];
const stageOf = (l) =>
  l.label === "Onboarding" || /^Forms 360|^Auditoria/.test(l.label) ? "onb" : l.label === "Offboarding" ? "off" : "entrega";

const PROPOSTA_DO_PRODUTO = {
  assessoria: "./proposta-assessoria-light-pro/index.html",
  aceleracao: "./proposta-aceleracao-comercial/index.html",
  evolucao: "./proposta-evolucao-juridica/index.html",
  estruturacao: "./proposta-estruturacao-pro/index.html",
  social: "./proposta-social-media/index.html",
  instagram: "./proposta-estruturacao-instagram/index.html",
};

const TRILHA_INFO = {
  "./trilha-account/index.html": { d: "Relacionamento, retenção, estratégia e expansão da carteira.", img: "./trilhas/thumbs/trilha-account.png" },
  "./trilha-gestor-projetos/index.html": { d: "Organização, prazos, grupos dos clientes e previsibilidade.", img: "./trilhas/thumbs/trilha-gestor-projetos.png" },
  "./trilha-gestor-trafego/index.html": { d: "Campanhas, criativos, otimização e análise de funil.", img: "./trilhas/thumbs/trilha-gestor-trafego.png" },
};

export function hubHTML({ LOGO_URI, HUB_ICONS, HUB_SEARCH_JS, PRODUCTS, COMERCIAL, COMERCIAL_KNOW, TRAFEGO, ACADEMIA, TRILHAS, GUIAS, TESES, MODULOS, CURSOS, LINKS }) {
  const ico = (k) => `<span class="ico ico-${k}">${svg(HUB_ICONS[k] || HUB_ICONS.doc)}</span>`;
  const item = (l) => `<a class="item" href="${l.href}"${ext(l.href)}>${ico(l.kind)}<span class="it-txt"><span class="it">${esc(l.label)}</span><span class="is">${esc(l.sub)}</span></span>${ARROW}</a>`;

  const trilhasFn = TRILHAS.filter((t) => TRILHA_INFO[t.href]);
  const apresentacao = TRILHAS.find((t) => !TRILHA_INFO[t.href]);
  const prodLinks = PRODUCTS.reduce((a, p) => a + p.links.length + 1, 0);

  /* ───────── telas ───────── */
  const viewHead = (k, t, p) => `<header class="vh"><p class="kicker">${k}</p><h1>${t}</h1>${p ? `<p class="lead">${p}</p>` : ""}</header>`;

  const area = (id, n, t, d, count) => `<a class="area" href="#/${id}">
        <span class="area-ic">${svg(NAV_ICONS[id])}</span>${ARROW}
        <span class="area-n grad">${n}</span><h3>${t}</h3><p>${d}</p><span class="area-c">${count}</span></a>`;

  const inicio = `<section class="view on" data-view="inicio">
    <div class="hero">
      <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="kicker">Hub interno · E3 Company</p>
      <h1>Tudo da E3,<br/><span class="grad">em um só lugar.</span></h1>
      <p class="lead">Materiais de trabalho, guias e a sua trilha de aprendizado, organizados por área. Escolha por onde começar ou busque qualquer coisa no topo.</p>
    </div>
    <div class="areas">
      ${area("aprender", "01", "Aprender", "Academia de integração e a trilha de 90 dias da sua função.", `${MODULOS.length} módulos · ${trilhasFn.length} trilhas`)}
      ${area("produtos", "02", "Produtos", "Cada produto organizado da venda ao encerramento.", `${PRODUCTS.length} produtos · ${prodLinks} materiais`)}
      ${area("comercial", "03", "Comercial", "Propostas para a reunião de venda e capacitação comercial.", `${COMERCIAL.length} propostas · ${COMERCIAL_KNOW.length} materiais`)}
      ${area("trafego", "04", "Tráfego", "Criativos validados por tese e materiais do time de tráfego.", `${TRAFEGO.length} materiais`)}
      ${area("biblioteca", "05", "Biblioteca", "Teses por área, guias, cursos, formulários e links.", `${TESES.length} áreas de teses · ${GUIAS.length} guias`)}
    </div>
    <div class="split">
      <div class="panel integ">
        <div class="ring-wrap">${ringSVG()}<span class="ring-txt"><b id="pN">0</b><small>de ${MODULOS.length}</small></span></div>
        <div class="integ-t">
          <p class="kicker sm">Sua integração</p>
          <h3 id="integH">Comece pela Academia E3</h3>
          <p id="integP">Oito módulos curtos para entender a empresa, a cultura e o jeito de trabalhar. Cerca de ${Math.round(MODULOS.reduce((a, m) => a + m.min, 0) / 10) * 10} minutos.</p>
          <a class="btn" id="integGo" href="${ACADEMIA.href}">Abrir a Academia →</a>
        </div>
      </div>
      <div class="panel">
        <p class="kicker sm">Acesso rápido</p>
        <div class="items">
          ${[
            { label: "Onboarding · Assessoria", sub: "Deck do kickoff com o cliente", kind: "deck", href: "./onboarding-assessoria/index.html" },
            { label: GUIAS[0].label, sub: GUIAS[0].sub, kind: "doc", href: `./cursos/${GUIAS[0].file}` },
            { label: "Materiais sobre Teses", sub: `${TESES.length} áreas, com régua de CPL`, kind: "folder", href: "#/biblioteca" },
            { label: "Treinamento Comercial", sub: "Interativo, com raio-X, scripts e diagnóstico", kind: "deck", href: "./treinamento-comercial/index.html" },
          ].map(item).join("\n          ")}
        </div>
      </div>
    </div>
  </section>`;

  const aprender = `<section class="view" data-view="aprender">
    ${viewHead("Aprender", `Sua trilha <span class="grad">na E3</span>`, "Primeiro a integração, depois a formação da sua função. O progresso da Academia fica salvo neste navegador.")}
    <ol class="journey">
      <li><span class="j-n">1</span><div><b>Academia E3</b><span>Primeira semana · ${MODULOS.length} módulos com quiz</span></div></li>
      <li><span class="j-n">2</span><div><b>Trilha da sua função</b><span>90 dias · 12 semanas · com o seu líder</span></div></li>
      <li><span class="j-n">3</span><div><b>Certificação interna</b><span>Checkpoints ao longo da trilha</span></div></li>
    </ol>
    <div class="blk">
      <div class="blk-h"><h2>Academia E3</h2><p>Leia na ordem. Acertou as 3 perguntas do quiz, o módulo fica concluído.</p><a class="more" href="${ACADEMIA.href}">Abrir a Academia →</a></div>
      <div class="mods">
        ${MODULOS.map((m, i) => `<a class="mod" data-mod="${m.id}" href="${ACADEMIA.href}#${m.id}"><span class="mod-n">${String(i + 1).padStart(2, "0")}</span><span class="mod-t">${esc(m.title)}</span><span class="mod-m">${m.min} min</span><span class="mod-ok" aria-hidden="true">✓</span></a>`).join("\n        ")}
      </div>
    </div>
    <div class="blk">
      <div class="blk-h"><h2>Trilhas por função</h2><p>Depois da Academia, cada pessoa segue a trilha do seu cargo.</p><a class="more" href="./trilhas/index.html">Todas as trilhas →</a></div>
      <div class="thumbs t3">
        ${trilhasFn.map((t) => `<a class="thumb" href="${t.href}"><img src="${TRILHA_INFO[t.href].img}" alt="" loading="lazy"/><span class="th-t">${esc(t.label)}</span><span class="th-s">${esc(TRILHA_INFO[t.href].d)}</span></a>`).join("\n        ")}
      </div>
    </div>
    ${apresentacao ? `<div class="blk"><div class="blk-h"><h2>Conheça a empresa</h2></div><div class="items narrow">${item(apresentacao)}</div></div>` : ""}
  </section>`;

  const prodTile = (p) => {
    const st = new Set(p.links.map(stageOf)); st.add("venda");
    return `<a class="ptile" href="#/produtos/${p.id}">${ARROW}
        <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
        <span class="dots">${STAGES.map((s) => `<i class="${st.has(s.id) ? "on" : ""}" title="${s.t}"></i>`).join("")}</span>
        <span class="area-c">${p.links.length + 1} materiais</span></a>`;
  };
  const produtos = `<section class="view" data-view="produtos">
    ${viewHead("Produtos", `Materiais por <span class="grad">produto</span>`, "Escolha o produto para ver tudo o que ele usa, na ordem em que o cliente passa: venda, onboarding, entrega e encerramento.")}
    <div class="ptiles">
      ${PRODUCTS.map(prodTile).join("\n      ")}
    </div>
  </section>`;

  const prodView = (p) => {
    const byStage = { venda: [{ label: "Proposta", sub: "Página da proposta", kind: "site", href: PROPOSTA_DO_PRODUTO[p.id] }], onb: [], entrega: [], off: [] };
    p.links.forEach((l) => byStage[stageOf(l)].push(l));
    return `<section class="view" data-view="produtos-${p.id}" data-title="${esc(p.name)}">
    <a class="backl" href="#/produtos">← Todos os produtos</a>
    ${viewHead("Produto", esc(p.name), esc(p.desc))}
    <div class="stages">
      ${STAGES.map((s) => `<div class="stage"><div class="st-h"><p class="st-n">${s.n}</p><div><h3>${s.t}</h3><p class="st-s">${s.s}</p></div></div>
        <div class="items">${byStage[s.id].length ? byStage[s.id].map(item).join("") : '<p class="none">Sem material nesta etapa ainda.</p>'}</div></div>`).join("\n      ")}
    </div>
  </section>`;
  };

  const comercial = `<section class="view" data-view="comercial">
    ${viewHead("Comercial", `Vender <span class="grad">melhor</span>`, "Propostas abertas com o escritório na reunião de venda e os materiais de capacitação do time.")}
    <div class="blk first">
      <div class="blk-h"><h2>Propostas</h2><p>Uma página por produto. Confira preços e condições atuais com o comercial antes de apresentar.</p></div>
      <div class="cgrid">
        ${COMERCIAL.map((l) => `<a class="ctile" href="${l.href}">${ARROW}<span class="c-k">Proposta</span><h3>${esc(l.label.replace(/^Proposta · /, ""))}</h3></a>`).join("\n        ")}
      </div>
    </div>
    <div class="blk">
      <div class="blk-h"><h2>Capacitação</h2><p>Treinamento, playbook e método.</p></div>
      <div class="items cols3">${COMERCIAL_KNOW.map(item).join("")}</div>
    </div>
  </section>`;

  /* Objetivos de campanha do Meta, do jeito que usamos no nicho jurídico (base: Auditoria de Mídia Paga da Estruturação). */
  const OBJETIVOS = [
    { n: "Reconhecimento", e: "Topo", p: "Fazer o escritório ser visto e lembrado na região.", q: "Perfil novo, cidade nova ou área nova do escritório.", c: "Vídeo do advogado se apresentando e dizendo com quem trabalha.", m: "Alcance, frequência e CPM" },
    { n: "Engajamento", e: "Topo e meio", p: "Criar conexão com conteúdo útil e formar público quente para o remarketing.", q: "Sempre que houver conteúdo bom rodando. Conversas no WhatsApp também podem sair daqui.", c: "Dica, explicação ou dúvida frequente da tese.", m: "Custo por visualização e por conversa" },
    { n: "Tráfego", e: "Meio", p: "Levar a pessoa para o site, a landing page ou o perfil.", q: "Pouco. Costuma trazer clique barato e de baixa qualidade; prefira Leads.", c: "Chamada para ler um conteúdo ou conhecer o escritório.", m: "CPC e visualização da página" },
    { n: "Leads", e: "Fundo", p: "Gerar contato: formulário instantâneo ou mensagem no WhatsApp. É a que enche o comercial.", q: "Principal campanha da maioria dos clientes.", c: "Anúncio direto, com convite para conversar sobre o caso.", m: "CPL e quantos leads viram consulta" },
    { n: "Vendas", e: "Fundo", p: "Otimiza pela conversão que nós informamos ao Meta (por exemplo, lead qualificado ou contrato vindo do CRM).", q: "Só com pixel ou API de conversões funcionando e volume de eventos. Sem isso, fique em Leads.", c: "O mesmo de Leads, com oferta clara do próximo passo.", m: "Custo por conversão e CAC" },
  ];
  const EXTRAS = [
    { n: "Remarketing", t: "Não é objetivo, é público", p: "Volta a aparecer para quem já viu o vídeo, interagiu ou chamou e não fechou. Funciona com bastidores e com como é o primeiro atendimento." },
    { n: "Google Pesquisa", t: "Fora do Meta", p: "Aparece para quem já está procurando advogado no Google. Texto curto que responde à busca, com a área e a cidade." },
  ];
  const BIBLIOTECAS = TRAFEGO.filter((l) => l.lib);
  const trafego = `<section class="view" data-view="trafego">
    ${viewHead("Tráfego", `Tráfego para o <span class="grad">nicho jurídico</span>`, "Tudo de tráfego em um só lugar: como estruturamos as campanhas, onde buscar referência e os criativos que já performaram.")}
    <nav class="jump">${["Estrutura de campanhas", "Criativos validados", "Biblioteca de anúncios", "Formação"].map((t, i) => `<a href="#b${i + 4}">${t}</a>`).join("")}</nav>

    <div class="blk first" id="b4">
      <div class="blk-h"><h2>Estrutura de campanhas</h2><p>Para que serve cada objetivo do Meta Ads no nicho jurídico.</p></div>
      <div class="funil">
        <div class="fz"><b>Topo · Descoberta</b><span>A pessoa ainda não sabe que tem um direito. Explique e desperte a atenção.</span></div>
        <div class="fz"><b>Meio · Confiança</b><span>Já entende o problema e está avaliando. Mostre que sabe do assunto.</span></div>
        <div class="fz"><b>Fundo · Decisão</b><span>Está pronta para agir. Convide para conversar, de forma clara e direta.</span></div>
      </div>
      <div class="objs">
        ${OBJETIVOS.map((o) => `<article class="obj"><header><h3>${o.n}</h3><span class="tag">${o.e}</span></header>
          <p class="o-p">${o.p}</p>
          <dl><dt>Quando usar</dt><dd>${o.q}</dd><dt>Criativo</dt><dd>${o.c}</dd><dt>Olhe para</dt><dd>${o.m}</dd></dl></article>`).join("\n        ")}
        ${EXTRAS.map((o) => `<article class="obj alt"><header><h3>${o.n}</h3><span class="tag">${o.t}</span></header><p class="o-p">${o.p}</p></article>`).join("\n        ")}
      </div>
      <p class="oab"><b>OAB:</b> anúncio de advocacia é informativo. Nada de promessa de resultado, preço como chamariz ou apelo de venda (Provimento 205/2021).</p>
    </div>

    <div class="blk" id="b5">
      <div class="blk-h"><h2>Criativos validados</h2><p>Os que já performaram, separados por tese. Consulte antes de produzir um criativo novo.</p></div>
      <div class="cgrid">
        ${TRAFEGO.filter((l) => l.tile).map((l) => `<a class="ctile" href="${l.href}"${ext(l.href)}>${ARROW}<span class="c-k">${esc(l.tile)}</span><h3>${esc(l.label)}</h3><p class="c-s">${esc(l.sub)}</p></a>`).join("\n        ")}
      </div>
    </div>

    <div class="blk" id="b6">
      <div class="blk-h"><h2>Biblioteca de anúncios</h2><p>Onde ver o que outros escritórios estão anunciando, para se basear.</p></div>
      <div class="cgrid">
        ${BIBLIOTECAS.map((l) => `<a class="ctile" href="${l.href}"${ext(l.href)}>${ARROW}<span class="c-k">${esc(l.lib)}</span><h3>${esc(l.label)}</h3><p class="c-s">${esc(l.sub)}</p></a>`).join("\n        ")}
      </div>
      <ol class="steps">
        <li><b>Filtre</b>País <i>Brasil</i> e categoria <i>Todos os anúncios</i>.</li>
        <li><b>Busque pelo problema</b>Use o que o cliente digitaria: “benefício negado INSS”, “revisão da vida toda”, “demissão sem justa causa”, além de “advogado + área”.</li>
        <li><b>Olhe o tempo no ar</b>Anúncio ativo há semanas é sinal de que está dando resultado. Abra e veja quantas versões ele tem.</li>
        <li><b>Anote, não copie</b>Leve o gancho, o formato e o ângulo. O texto e o vídeo são sempre do nosso cliente.</li>
      </ol>
    </div>

    <div class="blk" id="b7">
      <div class="blk-h"><h2>Formação</h2><p>Para quem está entrando no time de tráfego.</p></div>
      <div class="items cols3">${TRAFEGO.filter((l) => !l.tile && !l.lib).map(item).join("")}</div>
    </div>
  </section>`;

  const biblioteca = `<section class="view" data-view="biblioteca">
    ${viewHead("Biblioteca", `Consulta do <span class="grad">dia a dia</span>`, "Teses, guias, cursos, formulários e links. Para achar um trecho específico, use a busca no topo: ela lê o conteúdo de todos os materiais.")}
    <nav class="jump">${["Teses por área", "Guias", "Cursos", "Formulários e links"].map((t, i) => `<a href="#b${i}">${t}</a>`).join("")}</nav>
    <div class="blk first" id="b0">
      <div class="blk-h"><h2>Teses por área</h2><p>Cada área com as suas teses, público e régua de CPL.</p><a class="more" href="./materiais-pdf/index.html">Ver todas →</a></div>
      <div class="thumbs t4">
        ${TESES.map((t) => `<a class="thumb" href="${t.href}"><img src="./materiais-pdf/thumbs/${t.slug}.png" alt="" loading="lazy"/><span class="th-t">${esc(t.title.replace(/^Material de Tese\s*[—-]\s*/i, ""))}</span></a>`).join("\n        ")}
      </div>
    </div>
    <div class="blk" id="b1">
      <div class="blk-h"><h2>Guias</h2><p>Em PDF, para ler ou mandar.</p></div>
      <div class="items cols2">${GUIAS.map((g) => item({ label: g.label, sub: g.sub, kind: "doc", href: `./cursos/${g.file}` })).join("")}</div>
    </div>
    <div class="blk" id="b2">
      <div class="blk-h"><h2>Cursos</h2><p>Vídeos internos e plataformas. Acessos com o seu líder.</p><a class="more" href="./cursos/index.html">Página de cursos →</a></div>
      <div class="items cols3">${CURSOS.map(item).join("")}</div>
    </div>
    <div class="blk" id="b3">
      <div class="blk-h"><h2>Formulários e links</h2><p>Pedidos para web e CRM.</p><a class="more" href="./links-uteis/index.html">Links úteis →</a></div>
      <div class="items cols2">${LINKS.map(item).join("")}</div>
    </div>
  </section>`;

  const NAV = [
    ["inicio", "Início"], ["aprender", "Aprender"], ["produtos", "Produtos"], ["comercial", "Comercial"], ["trafego", "Tráfego"], ["biblioteca", "Biblioteca"],
  ];
  const navLink = ([id, t], cls) => `<a class="${cls}" data-nav="${id}" href="#/${id}">${svg(NAV_ICONS[id])}<span>${t}</span></a>`;

  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>Hub E3 Company</title>
<link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head>
<body>
<div class="amb" aria-hidden="true"><i class="g g1"></i><i class="g g2"></i><i class="grid"></i><i class="noise"></i></div>

<aside class="side">
  <a class="logo" href="#/inicio"><img src="${LOGO_URI}" alt="E3 Company"/></a>
  <nav class="snav">
    ${navLink(NAV[0], "nl")}
    <p class="ng">Aprender</p>
    ${navLink(NAV[1], "nl")}
    <p class="ng">Trabalho</p>
    ${navLink(NAV[2], "nl")}
    ${navLink(NAV[3], "nl")}
    ${navLink(NAV[4], "nl")}
    <p class="ng">Consulta</p>
    ${navLink(NAV[5], "nl")}
  </nav>
  <a class="sprog" href="#/aprender">
    <span class="sp-t">Academia E3 <b id="sN">0/${MODULOS.length}</b></span>
    <span class="bar"><i id="sBar"></i></span>
    <span class="sp-s" id="sS">Integração de quem chega</span>
  </a>
</aside>

<div class="app">
  <header class="top">
    <a class="mlogo" href="#/inicio"><img src="${LOGO_URI}" alt="E3 Company"/></a>
    <p class="crumb" id="crumb">Início</p>
    <label class="search">
      ${svg(NAV_ICONS.search)}
      <input id="q" type="search" placeholder="Buscar em todos os materiais…" autocomplete="off" aria-label="Buscar"/>
      <kbd id="kbd">⌘K</kbd>
    </label>
  </header>
  <main>
    <section class="results hide" id="results" aria-live="polite"></section>
    <div id="views">
    ${inicio}
    ${aprender}
    ${produtos}
    ${PRODUCTS.map(prodView).join("\n    ")}
    ${comercial}
    ${trafego}
    ${biblioteca}
    </div>
  </main>
  <footer>E3 Company · o hub de marketing e vendas para advogados · uso interno</footer>
</div>

<nav class="tabbar">
  ${NAV.map((n) => navLink(n, "tb")).join("\n  ")}
</nav>

<script>
${HUB_SEARCH_JS}
(function(){
  var NAMES = { inicio: "Início", aprender: "Aprender", produtos: "Produtos", comercial: "Comercial", trafego: "Tráfego", biblioteca: "Biblioteca" };
  var OLD = { comece: "aprender", produtos: "produtos", comercial: "comercial", biblioteca: "biblioteca", conhecimento: "biblioteca" };
  var views = [].slice.call(document.querySelectorAll(".view"));
  var navs = [].slice.call(document.querySelectorAll("[data-nav]"));
  var crumb = document.getElementById("crumb");
  function route(){
    var h = location.hash;
    if (/^#q=/.test(h)) return;
    if (/^#b\\d$/.test(h)) { var t = document.querySelector(h); if (t) t.scrollIntoView({ behavior: "smooth" }); return; }
    var m = /^#\\/([\\w-]+)(?:\\/([\\w-]+))?/.exec(h), v = "inicio", sub = null;
    if (m) { v = m[1]; sub = m[2] || null; } else if (OLD[h.slice(1)]) v = OLD[h.slice(1)];
    var el = document.querySelector('.view[data-view="' + (sub ? v + "-" + sub : v) + '"]') || document.querySelector('.view[data-view="' + v + '"]') || views[0];
    var top = el.dataset.view.split("-")[0];
    views.forEach(function(x){ x.classList.toggle("on", x === el); });
    navs.forEach(function(a){ a.classList.toggle("on", a.dataset.nav === top); });
    crumb.innerHTML = (el.dataset.title ? '<a href="#/' + top + '">' + NAMES[top] + '</a> / <b>' + el.dataset.title + "</b>" : "<b>" + NAMES[top] + "</b>");
    document.title = (top === "inicio" ? "" : (el.dataset.title || NAMES[top]) + " · ") + "Hub E3 Company";
    window.__hubRoute = h || "#/inicio";
    if (window.__hubClearSearch) window.__hubClearSearch();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route); route();

  /* progresso da Academia (salvo pela própria Academia neste navegador) */
  var MODS = ${JSON.stringify(MODULOS.map((m) => ({ id: m.id, t: m.title })))};
  var done = {}; try { done = JSON.parse(localStorage.getItem("e3-academia-v1") || "{}"); } catch(e){}
  var n = MODS.filter(function(m){ return done[m.id]; }).length, N = MODS.length;
  var next = MODS.filter(function(m){ return !done[m.id]; })[0];
  document.getElementById("pN").textContent = n;
  document.getElementById("sN").textContent = n + "/" + N;
  document.getElementById("sBar").style.width = (n / N * 100) + "%";
  var arc = document.getElementById("pArc"); if (arc) arc.style.strokeDashoffset = 301.6 * (1 - n / N);
  document.querySelectorAll(".mod").forEach(function(a){ a.classList.toggle("done", !!done[a.dataset.mod]); });
  if (n === N) {
    document.getElementById("integH").textContent = "Academia concluída";
    document.getElementById("integP").textContent = "Agora siga a trilha de 90 dias da sua função, com o seu líder acompanhando.";
    var g = document.getElementById("integGo"); g.textContent = "Ver as trilhas →"; g.href = "#/aprender";
    document.getElementById("sS").textContent = "Concluída · siga a sua trilha";
  } else if (n > 0) {
    document.getElementById("integH").textContent = "Continue de onde parou";
    document.getElementById("integP").textContent = "Próximo módulo: " + next.t + ".";
    var g2 = document.getElementById("integGo"); g2.textContent = "Continuar →"; g2.href = "${ACADEMIA.href}#" + next.id;
    document.getElementById("sS").textContent = "Próximo: " + next.t;
  }
})();
</script>
</body></html>`;
}

function ringSVG() {
  return `<svg class="ring" viewBox="0 0 110 110"><defs><linearGradient id="rg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FF3300"/><stop offset=".5" stop-color="#FF5F1F"/><stop offset="1" stop-color="#FFB020"/></linearGradient></defs>
        <circle cx="55" cy="55" r="48" class="r-tr"/><circle id="pArc" cx="55" cy="55" r="48" class="r-ar" stroke="url(#rg)"/></svg>`;
}

const CSS = `
:root{--o:#FF5F1F;--o2:#FF3300;--y:#FFB020;--bg:#050505;--ink:#fff;--mut:rgba(255,255,255,.6);--dim:rgba(255,255,255,.38);--line:rgba(255,255,255,.09);--line2:rgba(255,255,255,.14);--card:rgba(255,255,255,.035);--card2:rgba(255,255,255,.065);--d:'Bricolage Grotesque',system-ui,sans-serif;--s:'DM Sans',system-ui,sans-serif;--ease:cubic-bezier(.22,1,.36,1);--side:268px}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:90px}
body{background:var(--bg);color:var(--ink);font-family:var(--s);-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:inherit;text-decoration:none}
.grad{background:linear-gradient(100deg,var(--o2) 0%,var(--o) 45%,var(--y) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hide{display:none!important}

/* ambiente (igual ao onboarding) */
.amb{position:fixed;inset:0;pointer-events:none;z-index:0}
.amb i{position:absolute;display:block}
.amb .g{border-radius:50%;filter:blur(120px)}
.amb .g1{width:46vw;height:46vw;left:12%;top:-22%;background:rgba(255,95,31,.16)}
.amb .g2{width:40vw;height:40vw;right:-8%;bottom:-20%;background:rgba(255,51,0,.1)}
.amb .grid{inset:0;background-image:linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(ellipse 70% 60% at 55% 30%,#000 20%,transparent 80%);mask-image:radial-gradient(ellipse 70% 60% at 55% 30%,#000 20%,transparent 80%)}
.amb .noise{inset:0;opacity:.06;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}

/* menu lateral */
.side{position:fixed;top:0;left:0;bottom:0;width:var(--side);z-index:10;display:flex;flex-direction:column;padding:26px 16px 18px;border-right:1px solid var(--line);background:rgba(8,6,5,.62);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.side .logo{padding:0 10px 18px}
.side .logo img{height:44px;display:block;filter:drop-shadow(0 0 24px rgba(255,95,31,.3))}
.snav{display:flex;flex-direction:column;gap:3px}
.ng{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);font-weight:700;margin:22px 12px 8px}
.nl{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:12px;color:var(--mut);font-weight:600;font-size:.96rem;transition:background .25s,color .25s}
.nl svg{width:19px;height:19px;flex:none}
.nl:hover{background:var(--card);color:#fff}
.nl.on{color:#fff;background:linear-gradient(100deg,rgba(255,95,31,.2),rgba(255,95,31,.03));box-shadow:inset 2px 0 0 var(--o)}
.nl.on svg{color:var(--o)}
.sprog{margin-top:auto;display:flex;flex-direction:column;gap:9px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--card);transition:border-color .25s}
.sprog:hover{border-color:rgba(255,95,31,.45)}
.sp-t{display:flex;justify-content:space-between;font-family:var(--d);font-weight:700;font-size:.98rem}
.sp-t b{color:var(--o)}
.sp-s{font-size:.8rem;color:var(--dim);line-height:1.4}
.bar{display:block;height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
.bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,var(--o2),var(--o),var(--y));transition:width .8s var(--ease)}

/* área principal */
.app{position:relative;z-index:2;margin-left:var(--side);min-height:100vh;display:flex;flex-direction:column;overflow-x:clip}
.top{position:sticky;top:0;z-index:8;display:flex;align-items:center;gap:20px;padding:16px 44px;background:linear-gradient(180deg,rgba(5,5,5,.92),rgba(5,5,5,.7));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.mlogo{display:none}
.mlogo img{height:30px;display:block}
.crumb{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);font-weight:700}
.crumb b{color:#fff;font-weight:700}
.crumb a:hover{color:var(--o)}
.search{flex:1;max-width:540px;margin-left:auto;position:relative}
.search svg{position:absolute;left:16px;top:50%;transform:translateY(-50%);width:17px;height:17px;color:var(--dim);pointer-events:none}
.search input{width:100%;height:46px;border-radius:14px;border:1px solid var(--line2);background:rgba(255,255,255,.04);color:#fff;font-family:var(--s);font-size:.95rem;padding:0 64px 0 44px;outline:none;transition:.2s}
.search input::placeholder{color:rgba(255,255,255,.38)}
.search input:focus{border-color:rgba(255,95,31,.55);box-shadow:0 0 0 4px rgba(255,95,31,.1)}
.search kbd{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-family:var(--s);font-size:.72rem;color:var(--dim);border:1px solid var(--line2);border-radius:6px;padding:3px 7px}
main{flex:1;width:100%;max-width:1320px;padding:48px 44px 90px}
footer{text-align:center;color:rgba(255,255,255,.28);font-size:.8rem;padding:0 32px 34px}

.view{display:none}
.view.on{display:block;animation:rise .7s var(--ease)}
@keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}

.kicker{font-size:13px;letter-spacing:.26em;text-transform:uppercase;color:var(--o);font-weight:700;display:flex;align-items:center;gap:12px}
.kicker::before{content:"";width:26px;height:2px;background:linear-gradient(90deg,var(--o2),var(--o));border-radius:2px}
.kicker.sm{font-size:11px;letter-spacing:.22em;margin-bottom:12px}
.kicker.sm::before{width:18px}
.vh{margin-bottom:40px}
.vh h1{font-family:var(--d);font-weight:800;font-size:clamp(2.6rem,5vw,4.2rem);line-height:.98;letter-spacing:-.04em;margin-top:16px}
.lead{color:var(--mut);font-size:1.12rem;line-height:1.6;max-width:62ch;margin-top:16px}

/* início */
.hero{position:relative;padding:34px 0 46px}
.hero>*:not(.rings){position:relative;z-index:1}
.hero h1{font-family:var(--d);font-weight:800;font-size:clamp(3rem,6.6vw,6rem);line-height:.94;letter-spacing:-.048em;margin-top:18px}
.rings{position:absolute;right:6%;top:52%;width:0;height:0;pointer-events:none;z-index:0}
.rings i{position:absolute;left:50%;top:50%;border-radius:50%;border:1px solid rgba(255,95,31,.18);transform:translate(-50%,-50%);animation:ring 8s var(--ease) infinite}
.rings i:nth-child(1){width:300px;height:300px}
.rings i:nth-child(2){width:480px;height:480px;border-color:rgba(255,95,31,.11);animation-delay:-2.6s}
.rings i:nth-child(3){width:680px;height:680px;border-color:rgba(255,95,31,.06);animation-delay:-5.2s}
@keyframes ring{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.05)}}

.areas{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.area{position:relative;overflow:hidden;display:flex;flex-direction:column;min-height:236px;padding:24px;border:1px solid var(--line);border-radius:22px;background:var(--card);transition:transform .45s var(--ease),border-color .3s,background .3s}
.area::after{content:"";position:absolute;inset:auto -30% -60% auto;width:70%;height:90%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,95,31,.25),transparent);opacity:0;transition:opacity .4s}
.area:hover{transform:translateY(-4px);border-color:rgba(255,95,31,.45);background:var(--card2)}
.area:hover::after{opacity:1}
.area-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(255,95,31,.13);color:var(--o)}
.area-ic svg{width:22px;height:22px}
.area-n{font-family:var(--d);font-weight:800;font-size:.9rem;letter-spacing:.1em;margin-top:22px}
.area h3{font-family:var(--d);font-weight:800;font-size:1.6rem;letter-spacing:-.02em;margin-top:4px}
.area p{color:var(--mut);font-size:.93rem;line-height:1.5;margin-top:6px}
.area-c{margin-top:auto;padding-top:16px;font-size:.8rem;font-weight:700;color:var(--dim);letter-spacing:.04em}
.arr{position:absolute;top:22px;right:22px;width:18px;height:18px;color:rgba(255,255,255,.3);transition:.3s var(--ease)}
.area:hover .arr,.ptile:hover .arr,.ctile:hover .arr,.item:hover .arr{color:var(--o);transform:translate(2px,-2px)}

.split{display:grid;grid-template-columns:1.05fr 1fr;gap:16px;margin-top:16px}
.panel{border:1px solid var(--line);border-radius:22px;background:var(--card);padding:26px}
.integ{display:flex;align-items:center;gap:28px;background:radial-gradient(ellipse 80% 70% at 0% 0%,rgba(255,95,31,.16),transparent 65%),var(--card);border-color:rgba(255,95,31,.28)}
.ring-wrap{position:relative;flex:none;width:118px;height:118px}
.ring{width:100%;height:100%;transform:rotate(-90deg)}
.r-tr{fill:none;stroke:rgba(255,255,255,.09);stroke-width:8}
.r-ar{fill:none;stroke-width:8;stroke-linecap:round;stroke-dasharray:301.6;stroke-dashoffset:301.6;transition:stroke-dashoffset 1.2s var(--ease)}
.ring-txt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ring-txt b{font-family:var(--d);font-weight:800;font-size:2.1rem;line-height:1}
.ring-txt small{color:var(--dim);font-size:.78rem}
.integ h3{font-family:var(--d);font-weight:800;font-size:1.55rem;letter-spacing:-.02em}
.integ p{color:var(--mut);font-size:.95rem;line-height:1.55;margin-top:6px}
.btn{display:inline-flex;margin-top:16px;padding:11px 18px;border-radius:999px;font-weight:700;font-size:.92rem;color:#fff;background:linear-gradient(100deg,var(--o2),var(--o));box-shadow:0 10px 30px rgba(255,95,31,.28);transition:transform .3s var(--ease),box-shadow .3s}
.btn:hover{transform:translateY(-2px);box-shadow:0 14px 36px rgba(255,95,31,.38)}

/* listas de materiais */
.items{display:flex;flex-direction:column;gap:10px}
.items.cols2{display:grid;grid-template-columns:repeat(2,1fr)}
.items.cols3{display:grid;grid-template-columns:repeat(3,1fr)}
.items.narrow{max-width:560px}
.item{position:relative;display:flex;align-items:center;gap:14px;padding:13px 48px 13px 13px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.025);transition:border-color .25s,background .25s}
.item .arr{top:50%;right:16px;margin-top:-9px}
.item:hover{border-color:rgba(255,95,31,.45);background:var(--card2)}
.it-txt{display:flex;flex-direction:column;min-width:0}
.it{font-weight:700;font-size:.98rem}
.is{color:var(--dim);font-size:.82rem;margin-top:2px}
.ico{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center}
.ico svg{width:19px;height:19px}
.ico-deck,.ico-folder{background:rgba(255,95,31,.14);color:#ff7a45}
.ico-doc{background:rgba(214,170,120,.14);color:#e2b98a}
.ico-site,.ico-link{background:rgba(110,150,255,.14);color:#8aa8ff}
.ico-form,.ico-trail{background:rgba(80,200,140,.14);color:#6fd6a3}
.ico-video{background:rgba(240,90,120,.14);color:#f2849a}
.ico-course{background:rgba(190,130,255,.14);color:#c39bff}

/* blocos */
.blk{margin-top:52px}
.blk.first{margin-top:0}
.blk-h{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 16px;margin-bottom:18px}
.blk-h h2{font-family:var(--d);font-weight:800;font-size:1.65rem;letter-spacing:-.02em}
.blk-h p{color:var(--dim);font-size:.93rem}
.more{margin-left:auto;font-weight:700;font-size:.88rem;color:var(--o)}
.more:hover{text-decoration:underline}

/* aprender */
.journey{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid var(--line);border-radius:20px;background:var(--card);overflow:hidden}
.journey li{display:flex;align-items:center;gap:14px;padding:20px 22px;border-right:1px solid var(--line)}
.journey li:last-child{border-right:0}
.j-n{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-family:var(--d);font-weight:800;background:linear-gradient(135deg,var(--o2),var(--o));box-shadow:0 8px 22px rgba(255,95,31,.3)}
.journey b{display:block;font-family:var(--d);font-size:1.08rem}
.journey span:not(.j-n){color:var(--dim);font-size:.85rem}
.mods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.mod{display:flex;align-items:center;gap:16px;padding:15px 18px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.025);transition:border-color .25s,background .25s}
.mod:hover{border-color:rgba(255,95,31,.45);background:var(--card2)}
.mod-n{font-family:var(--d);font-weight:800;color:var(--o);font-size:.95rem;width:24px}
.mod-t{flex:1;font-weight:700}
.mod-m{color:var(--dim);font-size:.82rem}
.mod-ok{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:.75rem;font-weight:800;border:1px solid var(--line2);color:transparent}
.mod.done{border-color:rgba(47,210,122,.3)}
.mod.done .mod-ok{background:#2fd27a;border-color:#2fd27a;color:#06210f}
.thumbs{display:grid;gap:16px}
.thumbs.t3{grid-template-columns:repeat(3,1fr)}
.thumbs.t4{grid-template-columns:repeat(4,1fr)}
.thumb{display:flex;flex-direction:column;gap:4px;padding:10px 10px 16px;border:1px solid var(--line);border-radius:18px;background:var(--card);transition:transform .45s var(--ease),border-color .3s}
.thumb:hover{transform:translateY(-4px);border-color:rgba(255,95,31,.45)}
.thumb img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:11px;display:block;margin-bottom:10px;background:#111}
.th-t{font-family:var(--d);font-weight:700;font-size:1.08rem;padding:0 6px}
.th-s{color:var(--dim);font-size:.86rem;line-height:1.45;padding:0 6px}

/* produtos */
.ptiles{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.ptile{position:relative;display:flex;flex-direction:column;min-height:200px;padding:26px;border:1px solid var(--line);border-radius:22px;background:var(--card);transition:transform .45s var(--ease),border-color .3s,background .3s}
.ptile:hover{transform:translateY(-4px);border-color:rgba(255,95,31,.45);background:var(--card2)}
.ptile h3{font-family:var(--d);font-weight:800;font-size:1.5rem;letter-spacing:-.02em;padding-right:30px}
.ptile p{color:var(--mut);font-size:.93rem;line-height:1.5;margin-top:6px}
.dots{display:flex;gap:6px;margin-top:auto;padding-top:20px}
.dots i{width:30px;height:4px;border-radius:4px;background:rgba(255,255,255,.1)}
.dots i.on{background:linear-gradient(90deg,var(--o2),var(--o))}
.ptile .area-c{padding-top:10px}
.backl{display:inline-block;color:var(--dim);font-weight:600;font-size:.9rem;margin-bottom:18px}
.backl:hover{color:var(--o)}
.stages{display:flex;flex-direction:column;gap:14px}
.stage{display:grid;grid-template-columns:280px 1fr;gap:24px;align-items:start;border:1px solid var(--line);border-radius:20px;background:var(--card);padding:22px}
.st-h{display:flex;gap:16px;align-items:flex-start}
.stage .items{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.st-n{font-family:var(--d);font-weight:800;font-size:2rem;line-height:1;background:linear-gradient(100deg,var(--o2),var(--o),var(--y));-webkit-background-clip:text;background-clip:text;color:transparent}
.stage h3{font-family:var(--d);font-weight:800;font-size:1.2rem;margin-top:2px}
.st-s{color:var(--dim);font-size:.85rem;margin-top:3px}
.stage .item{padding:11px 40px 11px 11px}
.stage .ico{width:36px;height:36px;border-radius:10px}
.stage .ico svg{width:17px;height:17px}
.stage .it{font-size:.93rem}
.stage .item .arr{right:12px}
.none{color:var(--dim);font-size:.85rem;padding:12px;border:1px dashed var(--line2);border-radius:12px}

/* comercial */
.cgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.ctile{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:150px;padding:22px;border:1px solid var(--line);border-radius:20px;background:radial-gradient(ellipse 90% 80% at 100% 0%,rgba(255,95,31,.14),transparent 60%),var(--card);transition:transform .45s var(--ease),border-color .3s}
.ctile:hover{transform:translateY(-4px);border-color:rgba(255,95,31,.45)}
.c-k{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--o);font-weight:700}
.ctile h3{font-family:var(--d);font-weight:800;font-size:1.35rem;letter-spacing:-.015em;margin-top:6px}
.c-s{font-size:.86rem;color:var(--dim);margin-top:6px}
.funil{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px}
.fz{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(90deg,rgba(255,95,31,.10),transparent)}
.fz b{font-family:var(--d);font-size:1rem}.fz span{color:var(--mut);font-size:.86rem;line-height:1.45}
.objs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.obj{padding:20px;border:1px solid var(--line);border-radius:18px;background:var(--card)}
.obj header{display:flex;align-items:center;justify-content:space-between;gap:10px}
.obj h3{font-family:var(--d);font-weight:800;font-size:1.3rem;letter-spacing:-.015em}
.tag{font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--o);border:1px solid rgba(255,95,31,.35);border-radius:999px;padding:4px 9px;white-space:nowrap}
.o-p{color:var(--ink);font-size:.93rem;line-height:1.5;margin-top:10px}
.obj dl{margin-top:12px;display:grid;gap:2px}
.obj dt{font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin-top:8px}
.obj dd{font-size:.88rem;color:var(--mut);line-height:1.45}
.obj.alt{background:transparent;border-style:dashed}
.oab{margin-top:14px;font-size:.86rem;color:var(--mut)}.oab b{color:var(--o)}
.steps{list-style:none;counter-reset:st;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:14px}
.steps li{counter-increment:st;padding:16px;border:1px solid var(--line);border-radius:14px;font-size:.86rem;color:var(--mut);line-height:1.45}
.steps li::before{content:"0" counter(st);display:block;font-family:var(--d);font-weight:800;color:var(--o);font-size:.85rem;margin-bottom:4px}
.steps b{display:block;color:var(--ink);font-size:.95rem;margin-bottom:2px}.steps i{color:var(--ink);font-style:normal;font-weight:600}
@media(max-width:1100px){.objs,.steps{grid-template-columns:repeat(2,1fr)}}
@media(max-width:700px){.objs,.steps,.funil{grid-template-columns:1fr}}

/* biblioteca */
.jump{display:flex;flex-wrap:wrap;gap:8px;margin:-14px 0 34px}
.jump a{font-weight:600;font-size:.88rem;padding:9px 16px;border-radius:999px;border:1px solid var(--line2);color:var(--mut);transition:.2s}
.jump a:hover{border-color:rgba(255,95,31,.5);color:#fff}

/* busca */
.results{max-width:900px}
.res-head{margin:0 0 24px}
.res-head h2{font-family:var(--d);font-weight:800;font-size:2rem;letter-spacing:-.02em}
.res-head p{color:var(--mut);font-size:.98rem;margin-top:5px}
.res{border:1px solid var(--line);border-radius:18px;background:var(--card);margin-bottom:14px;overflow:hidden}
.res-top{position:relative;display:flex;align-items:center;gap:16px;padding:16px 52px 16px 16px;transition:.2s}
.res-top .arr{top:50%;margin-top:-9px}
.res-top:hover{background:var(--card2)}
.res-top:hover .arr{color:var(--o);transform:translate(2px,-2px)}
.res-t{display:flex;flex-direction:column;min-width:0}
.res-name{font-weight:700;font-size:1.06rem}
.res-g{color:var(--dim);font-size:.84rem;margin-top:2px}
.res-p{display:flex;flex-direction:column;gap:4px;padding:13px 22px 13px 74px;border-top:1px solid var(--line);transition:.2s}
.res-p:hover{background:rgba(255,95,31,.07)}
.res-pl{font-size:.72rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--o)}
.res-s{color:rgba(255,255,255,.72);font-size:.93rem;line-height:1.55}
.res-more{display:block;padding:10px 22px 14px 74px;border-top:1px solid var(--line);color:var(--dim);font-size:.8rem}
.empty-res{color:var(--mut);font-size:1rem;padding:8px 0 40px}
mark{background:rgba(255,95,31,.3);color:#fff;border-radius:3px;padding:0 2px}

/* barra inferior (celular) */
.tabbar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:20;justify-content:space-around;padding:8px 4px calc(8px + env(safe-area-inset-bottom));background:rgba(8,6,5,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-top:1px solid var(--line)}
.tb{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:.68rem;font-weight:600;color:var(--dim);padding:4px 6px;min-width:58px}
.tb svg{width:22px;height:22px}
.tb.on{color:var(--o)}

@media(max-width:1280px){.areas{grid-template-columns:repeat(2,1fr)}.thumbs.t4{grid-template-columns:repeat(3,1fr)}.items.cols3{grid-template-columns:repeat(2,1fr)}}
@media(max-width:1080px){.split{grid-template-columns:1fr}.ptiles,.cgrid{grid-template-columns:repeat(2,1fr)}.rings{display:none}}
@media(max-width:900px){
  .side{display:none}.app{margin-left:0}.tabbar{display:flex}
  .top{padding:12px 16px;gap:14px}.mlogo{display:block}.crumb{display:none}.search kbd{display:none}.search input{padding-right:14px;height:42px}
  main{padding:30px 16px 110px}footer{padding-bottom:96px}
  .journey{grid-template-columns:1fr}.journey li{border-right:0;border-bottom:1px solid var(--line)}.journey li:last-child{border-bottom:0}
  .mods,.thumbs.t3{grid-template-columns:1fr}.res-p,.res-more{padding-left:20px}
}
@media(max-width:640px){
  .stage{grid-template-columns:1fr;gap:16px}.areas,.ptiles,.cgrid,.items.cols2,.items.cols3{grid-template-columns:1fr}.thumbs.t4{grid-template-columns:repeat(2,1fr)}
  .area{min-height:0}.integ{flex-direction:column;align-items:flex-start}.panel{padding:20px}
  .hero{padding:10px 0 30px}.vh{margin-bottom:28px}.more{margin-left:0}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
