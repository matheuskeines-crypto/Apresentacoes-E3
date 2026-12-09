// Gera a Academia E3 (dist/academia/index.html): integração de quem chega na E3 Company.
// 8 módulos com vídeo (ou roteiro para gravar), apresentações e quiz; o progresso fica salvo no navegador de cada pessoa (localStorage "e3-academia-v1").
// Editar conteúdo: altere o array MODULOS abaixo. PROP(html, "rótulo") marca um bloco ainda em validação;
// sem rótulo, o bloco já foi aprovado e aparece como texto normal.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOGO = readFileSync(new URL("../logo_e3.b64", import.meta.url), "utf8").trim();
const LOGO_URI = `data:image/png;base64,${LOGO}`;
const distRoot = fileURLToPath(new URL("../dist", import.meta.url));

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ─── componentes de conteúdo ─── */
/* PROP(html, rótulo): bloco ainda em validação, com o rótulo amarelo.
   PROP(html) sem rótulo: conteúdo já aprovado pela liderança (2026-12-09), aparece como texto normal. */
const PROP = (html, k) => (k ? `<div class="prop"><span class="prop-k">${k}</span>${html}</div>` : html);
const P = (t) => `<p>${t}</p>`;
const H = (t) => `<h3>${t}</h3>`;
const LIST = (items) => `<ul class="lst">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const STATS = (items) => `<div class="stats">${items.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>`;
const CARDS = (items, cols = 2) => `<div class="cards c${cols}">${items.map(([t, d, k]) => `<div class="card">${k ? `<span class="ck">${k}</span>` : ""}<h4>${t}</h4><p>${d}</p></div>`).join("")}</div>`;
const STEPS = (items) => `<ol class="steps">${items.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ol>`;
const TABLE = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const NOTE = (t) => `<div class="tip">${t}</div>`;
const LINKS = (items) => `<div class="links">${items.map(([l, h]) => `<a href="${h}"${h.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${l} ↗</a>`).join("")}</div>`;

/* ─── vídeos e materiais visuais de cada módulo ───
   video:   { yt, capa, t, d }  yt = ID de um vídeo do YouTube ou "list=ID" de uma playlist;
            capa = ID de um vídeo para a imagem de capa (playlists não têm capa própria).
   extras:  lista de vídeos complementares, no mesmo formato.
   roteiro: { d, quem, formato, topicos: [[tempo, título, o que falar]] }
            Guia interno para quem for gravar: não aparece na página.
            Gravou? Suba no YouTube como "não listado", copie o ID (o trecho depois de watch?v=)
            e preencha video: { yt: "ID", capa: "ID", t: "título", d: "4 min" }.
   ver:     [[título, legenda, link, imagem]] — apresentações e materiais mostrados com capa. */
const YT = (v) => {
  const src = v.yt.startsWith("list=") ? `videoseries?${v.yt}&autoplay=1&rel=0` : `${v.yt}?autoplay=1&rel=0`;
  return `<button type="button" class="vid" data-src="https://www.youtube-nocookie.com/embed/${src}" aria-label="Assistir: ${esc(v.t)}">
          <img src="https://i.ytimg.com/vi/${v.capa || v.yt}/hqdefault.jpg" alt="" loading="lazy"/>
          <span class="vid-pl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
          <span class="vid-t"><b>${esc(v.t)}</b><span>${esc(v.d)}</span></span>
        </button>`;
};
const ROTEIRO = (r) => `<div class="todo">
          <div class="todo-h"><span class="todo-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg></span>
            <div><b>Vídeo a gravar · ${esc(r.d)}</b><span>Quem grava: ${esc(r.quem)} · ${esc(r.formato)}</span></div></div>
          <p>Enquanto o vídeo não fica pronto, siga pelo texto abaixo. O roteiro já está pronto para quem for gravar.</p>
          <details><summary>Ver roteiro de gravação</summary>
            <ol class="rot">${r.topicos.map(([tm, t, f]) => `<li><span class="rot-tm">${esc(tm)}</span><div><b>${esc(t)}</b><p>${f}</p></div></li>`).join("")}</ol>
            <p class="rot-dica">Grave de uma vez, sem editar: celular na horizontal ou Loom com a tela. Fale com as suas palavras, os tópicos são o guia. Depois suba no YouTube como “não listado” e mande o link para quem cuida do Hub.</p>
          </details>
        </div>`;
const ASSISTA = (m) => {
  /* o roteiro (m.roteiro) fica só aqui no código, como guia de gravação; a página mostra apenas vídeos prontos */
  if (!m.video && !m.extras) return "";
  const main = m.video ? YT(m.video) : "";
  const ext = (m.extras || []).map((v) => m.video ? `<div class="vx"><span class="vx-k">Complementar</span>${YT(v)}</div>` : YT(v)).join("");
  return `<div class="assista"><p class="as-k">Assista</p>${main}${ext && main ? `<div class="vxs">${ext}</div>` : ext}</div>`;
};
const VER = (items) => `<div class="ver"><p class="as-k">Veja a apresentação</p><div class="ver-g">${items.map(([t, d, h, img]) => `<a class="vc" href="${h}"><img src="${img}" alt="" loading="lazy"/><span class="vc-t">${esc(t)}</span><span class="vc-s">${esc(d)}</span></a>`).join("")}</div></div>`;
const DECK = (slug) => `./thumbs/deck-${slug}.png`;
const TESE = (slug) => `../materiais-pdf/thumbs/${slug}.png`;

/* Links internos (relativos a dist/academia/) */
const L = {
  apresentacao: "https://youtube.com/playlist?list=PLDqQzbm7q4NQ&si=Mf2_kLJ63HbhvBpB",
  produtos: "../index.html#produtos",
  comercial: "../index.html#comercial",
  teses: "../materiais-pdf/index.html",
  cursos: "../cursos/index.html",
  guia: "../cursos/guia-onboarding-e3.pdf",
  ficha: "../cursos/ficha-onboarding-modelo.pdf",
  cpp: "https://metodocpp.lovable.app/",
  playbook: "../playbook-assessoria-light-pro/index.html",
  manual: "../playbook-entrega-alinhamento/index.html",
  onboarding: "../onboarding-assessoria/index.html",
  links: "../links-uteis/index.html",
  trilhas: "../trilhas/index.html",
};

/* ─── os 8 módulos ─── */
const MODULOS = [
  {
    id: "empresa", min: 10, title: "Quem é a E3 Company",
    goal: "Entender o que a E3 faz, para quem e por que isso importa.",
    video: { yt: "list=PLDqQzbm7q4NQ", capa: "deBVCaE6eyE", t: "Apresentação da Empresa", d: "6 aulas curtas · cerca de 17 min" },
    body: [
      P("A <b>E3 Company</b> é uma empresa de <b>marketing e vendas para escritórios de advocacia</b>. Não atendemos qualquer negócio: o nosso cliente é o advogado e o escritório que querem crescer com previsibilidade, sem depender só de indicação."),
      STATS([["+1.000", "escritórios atendidos"], ["R$ 200M+", "em honorários gerados para clientes"], ["+R$ 20M", "investidos em mídia paga"]]),
      H("O que a gente entrega, em uma frase"),
      P("Fazemos o escritório <b>atrair os clientes certos, atender melhor e fechar mais contratos</b>. Para isso juntamos três coisas que normalmente ficam separadas: tráfego pago, estrutura comercial e presença digital."),
      H("Por que só o jurídico"),
      P("O mercado jurídico tem regras próprias (a publicidade do advogado é regulada pela OAB), um cliente final que chega com pressa e com dor, e teses muito diferentes entre si. Ser especialista nisso é o que faz a E3 saber o que converte em cada área: previdenciário, trabalhista, bancário, família, saúde e outras."),
      H("De E3 Digital para E3 Company"),
      P("Você ainda vai encontrar o nome antigo, <b>E3 Digital</b>, em materiais, e-mails e domínios. A empresa agora se chama <b>E3 Company</b>: use o nome novo em tudo o que produzir."),
      PROP(P("O nome novo marca a passagem de <b>agência</b> para <b>empresa de crescimento jurídico</b>: além de anúncios, a E3 entrega método, tecnologia própria (como o Minutta CRM) e acompanhamento comercial.")),
      LINKS([["Abrir a playlist no YouTube", L.apresentacao]]),
    ],
    quiz: [
      { q: "Quem é o cliente da E3 Company?", o: ["Qualquer pequena empresa", "Escritórios de advocacia e advogados", "Lojas de e-commerce"], a: 1 },
      { q: "Qual destes é um número oficial da E3?", o: ["+1.000 escritórios atendidos", "+50 mil clientes", "200 escritórios atendidos"], a: 0 },
      { q: "Qual nome você deve usar nos materiais novos?", o: ["E3 Digital", "E3 Company", "E3 Marketing"], a: 1 },
    ],
  },
  {
    id: "cultura", min: 12, title: "Cultura e jeito E3",
    goal: "Saber como a gente trabalha e o que é inegociável no dia a dia.",
    roteiro: { d: "4 min", quem: "diretoria ou um Account Manager", formato: "câmera, falando direto",
      topicos: [
        ["0:00", "Por que cultura importa aqui", "Uma frase sobre o que a E3 quer ser para o cliente e por que o jeito de trabalhar faz parte da entrega."],
        ["0:40", "Os princípios, com um caso real", "Passe pelos 6 princípios. Escolha dois e conte uma situação que aconteceu num squad, por exemplo um cliente atendido rápido numa crise."],
        ["2:20", "A semana de um squad", "Daily das 9h, otimização na segunda e terça, qualificação na quarta, briefing na quinta, BSC na sexta."],
        ["3:20", "O que é inegociável", "SLA de 60 minutos no grupo e prazo combinado. Feche dizendo o que você espera de quem está chegando."],
      ] },
    body: [
      PROP(CARDS([
        ["Missão", "Fazer escritórios de advocacia crescerem com previsibilidade, unindo marketing, tecnologia e vendas.", "Por que existimos"],
        ["Visão", "Ser a referência em crescimento para a advocacia no Brasil, medida pelo resultado dos nossos clientes.", "Aonde vamos"],
      ])),
      H("Nossos princípios"),
      P("Estes princípios vêm das regras de ouro que os squads já usam no dia a dia. Eles explicam como decidimos quando ninguém está olhando."),
      CARDS([
        ["O cliente é da E3, não de uma pessoa", "Não existe “cliente do Account” ou “cliente do Tráfego”. O cliente é do squad inteiro, e todo mundo responde por ele."],
        ["Sem dado não existe parecer, só achismo", "Antes de opinar sobre campanha ou lead, busque os números do funil: leads, MQL, SQL e contratos."],
        ["SLA em dia é inegociável", "O grupo do cliente tem resposta em até 60 minutos, das 9h às 18h. Ninguém encerra o dia com cliente sem resposta."],
        ["Atraso em D+0 é falha de gestão", "Prazo combinado com o cliente é compromisso. Se vai atrasar, avise antes, não depois."],
        ["Em crise, o squad ataca junto", "Cliente em risco não espera na fila. O squad para, diagnostica e age em conjunto."],
        ["Padronizar antes de escalar", "Comece do que já funcionou em teses parecidas e use a mesma nomenclatura em campanhas e criativos."],
      ]),
      H("Rituais"),
      PROP(TABLE(["Quando", "O quê", "Para quê"], [
        ["Todo dia, 9h–9h20", "Daily do squad", "Três perguntas: o que fiz ontem, o que faço hoje, o que me bloqueia. Passou de 20 minutos, vira conversa à parte."],
        ["Segunda e terça", "Otimização da base", "O gestor de tráfego revisa todas as campanhas."],
        ["Quarta", "Qualificação", "Perguntas de qualificação dos leads aos clientes."],
        ["Quinta", "Briefing semanal", "Registro do que foi feito e do que vem para cada cliente."],
        ["Sexta", "BSC", "Planilha de acompanhamento semanal atualizada."],
        ["A cada 15 dias", "Retrospectiva", "O que funcionou, o que travou e uma mudança para testar. É melhoria do time, não cobrança."],
      ])),
      PROP(LIST([
        "<b>Falamos claro com o cliente:</b> cada mensagem diz o que foi feito e qual é o próximo passo.",
        "<b>Assumimos o erro rápido:</b> problema escondido vira crise; problema avisado vira plano.",
        "<b>Aprendemos em público:</b> o que deu certo em um cliente vira padrão para o time inteiro.",
      ])),
    ],
    quiz: [
      { q: "Um cliente mandou mensagem no grupo às 15h. Qual é o prazo de resposta?", o: ["Até o fim do dia", "Até 60 minutos", "Até 24 horas"], a: 1 },
      { q: "O cliente diz que os leads são ruins. O que fazer primeiro?", o: ["Pausar todas as campanhas", "Buscar os números do funil: leads, MQL, SQL e contratos", "Concordar e trocar o criativo"], a: 1 },
      { q: "De quem é o cliente?", o: ["Do Account Manager", "Do gestor de tráfego", "Da E3 e do squad inteiro"], a: 2 },
    ],
  },
  {
    id: "estrutura", min: 10, title: "Estrutura: quem faz o quê",
    goal: "Entender as áreas da E3, como os squads funcionam e a quem recorrer.",
    roteiro: { d: "4 min", quem: "coordenação", formato: "câmera ou tela com o organograma",
      topicos: [
        ["0:00", "O caminho do cliente pelas áreas", "Comercial fecha, CS recebe, squad entrega, coordenação garante o SLA. Mostre a ordem."],
        ["1:00", "O squad por dentro", "O que o AM, o GP, o GT e o Consultor Comercial fazem num dia normal. Diga o nome do squad e das pessoas, se fizer sentido."],
        ["2:30", "A quem eu recorro", "Três situações comuns (acesso, cliente insatisfeito, pedido de arte) e quem resolve cada uma."],
        ["3:30", "A regra de ouro", "O cliente não enxerga áreas, enxerga a E3: ajude mesmo quando não for da sua área."],
      ] },
    body: [
      P("O cliente passa por várias áreas da E3, do primeiro contato até a renovação. Saber quem faz cada parte evita retrabalho e mensagem perdida."),
      PROP(STEPS([
        ["Diretoria", "Define estratégia, metas e prioridades. Inclui a diretoria operacional, que cuida da entrega."],
        ["Comercial", "SDR qualifica o lead e agenda a reunião; o closer apresenta a proposta e fecha o contrato."],
        ["Customer Success (CS)", "Recebe o cliente que fechou: confirma pagamento, contrato e agenda o onboarding. Cria o grupo oficial."],
        ["Coordenação", "Organiza acessos, garante o SLA dos squads e valida planos de crise."],
        ["Squads", "Pods que cuidam de uma carteira fixa de clientes, do onboarding à renovação."],
        ["Áreas de apoio", "Criação e design, web (landing pages), automação (integrações e IA), financeiro."],
      ])),
      H("O squad, por dentro"),
      P("Os squads são numerados e cada um tem a sua carteira. Todos fazem o mesmo tipo de trabalho: gestão das campanhas e relacionamento com o cliente."),
      CARDS([
        ["Account Manager (AM)", "Líder do squad. Relacionamento, estratégia, retenção e monetização. Conduz crises com a coordenação.", "Lidera"],
        ["Gestor de Projetos (GP)", "Organização e prazos. Triagem de demandas, grupos dos clientes (SLA de 60 min) e briefing semanal.", "Organiza"],
        ["Gestor de Tráfego (GT)", "Campanhas de mídia paga: estrutura, criativos, otimização diária, verba e análise do funil.", "Executa a mídia"],
        ["Consultor Comercial", "Nos planos Pro, Estruturação e Evolução Pro: rotina e processo comercial do escritório.", "Planos Pro"],
      ]),
      H("A quem eu recorro?"),
      TABLE(["Situação", "Fale com"], [
        ["Preciso de acesso a uma ferramenta", "Seu líder ou a coordenação"],
        ["Dúvida sobre campanha ou verba", "O gestor de tráfego do squad"],
        ["Cliente insatisfeito ou falando em cancelar", "O Account Manager (e a coordenação, se for risco)"],
        ["Arte, vídeo ou landing page", "O GP abre o briefing para criação ou web"],
        ["Pagamento, boleto ou nota do cliente", "Financeiro"],
        ["Proposta, preço ou contrato", "Comercial"],
      ]),
      NOTE("Regra de ouro do squad: se o problema não é da sua área (ex.: financeiro), ajude a resolver mesmo assim. O cliente não enxerga áreas, enxerga a E3."),
    ],
    quiz: [
      { q: "Quem é o líder do squad?", o: ["O gestor de tráfego", "O Account Manager", "O closer"], a: 1 },
      { q: "Quem responde os grupos dos clientes e faz o briefing semanal?", o: ["Gestor de Projetos", "Financeiro", "SDR"], a: 0 },
      { q: "Um squad é…", o: ["Um time temático (só criativos, só tráfego)", "Um pod que cuida de uma carteira fixa de clientes", "O time comercial"], a: 1 },
    ],
  },
  {
    id: "produtos", min: 12, title: "Produtos da E3",
    goal: "Saber o que cada produto entrega e onde estão os materiais de cada um.",
    roteiro: { d: "5 min", quem: "alguém do comercial", formato: "tela com a proposta aberta",
      topicos: [
        ["0:00", "O caminho de todo produto", "Proposta, onboarding, entrega e offboarding. Mostre a página de um produto no Hub."],
        ["0:45", "Assessoria Light e Pro", "O carro-chefe. O que os dois têm em comum e o que o Pro acrescenta. Use a proposta como apoio."],
        ["2:30", "Os outros produtos", "Aceleração Comercial, Evolução, Estruturação, Social Media e Instagram: uma frase para cada, dizendo para quem é."],
        ["4:00", "Extras e o cuidado com preço", "Minutta CRM, consultoria e programa de indicação. Reforce: preço e condição, sempre com o comercial."],
      ] },
    ver: [
      ["Proposta · Assessoria Light & Pro", "Como o produto é apresentado ao cliente", "../proposta-assessoria-light-pro/index.html", DECK("proposta-assessoria-light-pro")],
      ["Playbook · Assessoria Light & Pro", "Escopo, cronograma e funções do squad", "../playbook-assessoria-light-pro/index.html", DECK("playbook-assessoria-light-pro")],
    ],
    body: [
      P("Todo produto segue o mesmo caminho: <b>proposta → onboarding → entrega → offboarding</b>. Os materiais de cada etapa estão na seção Produtos do Hub."),
      CARDS([
        ["Assessoria Light & Pro", "Gestão de tráfego, CRM e presença digital. O Pro acrescenta landing page, alinhamento comercial e busca da escala.", "Carro-chefe"],
        ["Aceleração Comercial", "Estrutura o comercial do escritório: ICP, CRM, scripts e rotina de vendas.", "Comercial"],
        ["Evolução", "Posicionamento, conteúdo e presença digital do advogado, com versões Basic e Pro.", "Marca pessoal"],
        ["Estruturação", "Diagnóstico, CRM, mídia e comercial montados em 6 semanas.", "Projeto"],
        ["Social Media", "Gestão de redes com ciclo mensal: planejamento, roteiro, design e aprovação.", "Conteúdo"],
        ["Estruturação de Instagram", "Setup e posicionamento do perfil do escritório.", "Perfil"],
      ], 3),
      H("Extras que você vai ouvir"),
      LIST([
        "<b>Minutta CRM:</b> CRM com IA de atendimento (SDR) da própria E3, vendido como extra.",
        "<b>Consultoria Comercial:</b> playbook de vendas usado com o escritório do cliente.",
        "<b>Programa de indicação:</b> cliente que indica um escritório que fecha recebe uma bonificação.",
      ]),
      NOTE("Preços, prazos e condições mudam: confira sempre a proposta atual com o comercial antes de falar de valores com um cliente."),
      LINKS([["Materiais por produto", L.produtos], ["Propostas e comercial", L.comercial]]),
    ],
    quiz: [
      { q: "Qual é o caminho de todo produto?", o: ["Proposta → onboarding → entrega → offboarding", "Contrato → anúncio → cobrança", "Onboarding → proposta → entrega"], a: 0 },
      { q: "O que a Assessoria Pro acrescenta ao Light?", o: ["Nada, é só o nome", "Landing page, alinhamento comercial e busca da escala", "Somente mais anúncios"], a: 1 },
      { q: "Um cliente pergunta o preço de um produto. O que fazer?", o: ["Responder de memória", "Conferir a proposta atual com o comercial", "Dar um desconto"], a: 1 },
    ],
  },
  {
    id: "jornada", min: 15, title: "Jornada do cliente e Método CPP",
    goal: "Entender o caminho do cliente dentro da E3 e o método por trás da entrega.",
    roteiro: { d: "5 min", quem: "um Account Manager", formato: "tela com o deck de onboarding",
      topicos: [
        ["0:00", "O Método CPP", "Canais, produtos jurídicos e processo comercial. Por que tráfego sozinho não basta."],
        ["1:00", "Do contrato ao onboarding", "Passagem do comercial para o CS, reunião de onboarding, BM backup da E3 e ficha do escritório. Abra o deck e mostre 2 ou 3 slides."],
        ["2:30", "Campanhas no ar e acompanhamento", "Dias 8 a 15, relatório semanal, qualificação na quarta e planos de ação em 7, 14, 21 e 30 dias."],
        ["3:45", "Saúde do cliente", "Satisfeito, estável, em conflito e em risco: o que fazer em cada um, com um exemplo."],
        ["4:30", "Os 4 números", "Leads, MQL, SQL e contratos. Todo mundo do squad sabe esses números de cada cliente."],
      ] },
    ver: [
      ["Onboarding · Assessoria", "O deck usado na reunião com o cliente", "../onboarding-assessoria/index.html", DECK("onboarding-assessoria")],
      ["Manual de Entrega", "O que cada plano entrega em cada ciclo", "../playbook-entrega-alinhamento/index.html", DECK("playbook-entrega-alinhamento")],
    ],
    body: [
      H("O Método CPP"),
      CARDS([
        ["C · Canais de aquisição", "Os canais mais eficazes (Google, Meta, Instagram, WhatsApp) para gerar leads qualificados.", "C"],
        ["P · Produtos jurídicos", "As teses e serviços do escritório com maior potencial de retorno.", "P"],
        ["P · Processo comercial", "Do primeiro contato ao contrato: abordagem, qualificação, follow-up e fechamento.", "P"],
      ], 3),
      P("O CPP explica por que tráfego sozinho não basta: se o escritório não atende rápido ou não sabe fechar, o lead bom vira lead perdido."),
      H("Do lead ao cliente"),
      STEPS([
        ["Lead entra", "Por landing page, formulário, Instagram ou indicação."],
        ["Qualificação e reunião", "O SDR qualifica e agenda; o closer apresenta a proposta."],
        ["Contrato assinado", "O cliente é passado para o CS, que confirma o pagamento e define o squad."],
        ["Onboarding", "Reunião com o squad, coleta de acessos (incluindo a BM backup da E3), ficha do escritório e cronograma."],
        ["Campanhas no ar", "Entre os dias 8 e 15. O GT avisa o cliente no grupo e diz para qual número os leads vão chegar."],
        ["Acompanhamento", "Relatório semanal com dashboard para o cliente, qualificação na quarta, planos de ação com checagem em 7, 14, 21 e 30 dias."],
        ["NPS mensal", "Pesquisa de satisfação. Cliente promotor pode indicar outros escritórios."],
        ["Renovação ou offboarding", "Antes do fim do contrato, o AM conduz a renovação. Na saída, o offboarding entrega o resultado do período."],
      ]),
      H("Saúde do cliente"),
      TABLE(["Status", "O que significa", "O que fazer"], [
        ["Satisfeito", "Resultado e relação bons", "Manter a cadência e buscar indicação e upsell"],
        ["Estável", "Funcionando, sem encantamento", "Procurar o próximo ganho de resultado"],
        ["Em conflito", "Insatisfeito, ainda operando", "Plano de ação com o AM e acompanhamento mais próximo"],
        ["Em risco", "Pode pedir para sair", "Gestão de crise com a coordenação, no mesmo dia"],
      ]),
      NOTE("Os 4 números do funil que todo mundo deve saber de cada cliente: <b>leads, MQL (qualificados pelo marketing), SQL (qualificados para venda) e contratos</b>."),
      LINKS([["Guia de Onboarding (PDF)", L.guia], ["Ficha de Onboarding (PDF)", L.ficha], ["Metodologia CPP", L.cpp]]),
    ],
    quiz: [
      { q: "O que significa o CPP?", o: ["Custo por publicação", "Canais, Produtos jurídicos e Processo comercial", "Cliente, Preço e Prazo"], a: 1 },
      { q: "Quando as campanhas da Assessoria entram no ar?", o: ["No dia do onboarding", "Entre os dias 8 e 15", "Depois de 60 dias"], a: 1 },
      { q: "Um cliente está ‘em risco’. O que acontece?", o: ["Esperar o próximo relatório", "Gestão de crise com a coordenação, no mesmo dia", "Mudar o status para estável"], a: 1 },
    ],
  },
  {
    id: "ferramentas", min: 8, title: "Ferramentas do dia a dia",
    goal: "Conhecer as ferramentas que você vai usar e para que serve cada uma.",
    roteiro: { d: "4 min", quem: "um Gestor de Projetos", formato: "gravação de tela (Loom)",
      topicos: [
        ["0:00", "Tour pelo Hops", "Ficha do cliente, tarefas, planos de ação e grupos de WhatsApp. Mostre um cliente de exemplo."],
        ["1:30", "Grupos do cliente", "Como responder pelo número da E3 e o SLA de 60 minutos."],
        ["2:15", "Anúncios", "Onde fica a BM do cliente, o que é a BM backup e onde ficam as campanhas do Google Ads."],
        ["3:15", "Reuniões e acompanhamento", "TL;DV nas reuniões, BSC na sexta e painel de qualificação na quarta. Termine dizendo a quem pedir os acessos."],
      ] },
    extras: [{ yt: "list=PLCPZCnpqB0nA", capa: "D9m_E1bfUbY", t: "Minutta CRM na prática", d: "Playlist · 8 vídeos" }],
    body: [
      CARDS([
        ["Hops", "O CRM da E3: ficha do cliente, grupos de WhatsApp, tarefas e planos de ação. Está substituindo o ClickUp.", "CRM da E3"],
        ["ClickUp", "Ferramenta anterior de tarefas e planos de ação. Ainda aparece em processos antigos.", "Legado"],
        ["Meta Business Manager", "Onde ficam página, Instagram e conta de anúncios do cliente. Em todo onboarding, o cliente libera a BM backup da E3.", "Anúncios"],
        ["Google Ads", "Campanhas de pesquisa e Performance Max.", "Anúncios"],
        ["Minutta CRM", "CRM com IA de atendimento da E3, usado por clientes que contrataram o extra.", "Produto E3"],
        ["TL;DV", "Grava e transcreve as reuniões com o cliente.", "Reuniões"],
        ["WhatsApp (grupos)", "Canal oficial com cada cliente, pelo número da E3. SLA de 60 minutos.", "Atendimento"],
        ["BSC e Painel E3", "Planilha de acompanhamento semanal (sexta) e painel de qualificação (quarta).", "Acompanhamento"],
      ], 2),
      NOTE("Login e senha das ferramentas não ficam no Hub, que é público. Peça os seus acessos ao seu líder na primeira semana."),
      LINKS([["Cursos e plataformas", L.cursos], ["Links úteis", L.links]]),
    ],
    quiz: [
      { q: "Qual é o CRM da E3 que está substituindo o ClickUp?", o: ["Hops", "Kommo", "Trello"], a: 0 },
      { q: "O que o cliente precisa liberar em todo onboarding?", o: ["A senha do e-mail", "Acesso à BM backup da E3", "O CPF dos sócios"], a: 1 },
      { q: "Onde estão login e senha das ferramentas?", o: ["No Hub", "Com o seu líder", "No grupo do cliente"], a: 1 },
    ],
  },
  {
    id: "etica", min: 10, title: "Advocacia, teses e ética da OAB",
    goal: "Entender o que pode e o que não pode na publicidade do advogado e como as teses funcionam.",
    roteiro: { d: "4 min", quem: "um Account Manager, revisado pelo jurídico", formato: "tela com anúncios de exemplo",
      topicos: [
        ["0:00", "Por que isso é com a gente", "A OAB regula a publicidade do advogado, e é a E3 que escreve o anúncio."],
        ["0:40", "Pode e não pode, com exemplos", "Mostre dois anúncios: um informativo, que pode, e um que promete resultado, que não pode. Explique a diferença."],
        ["2:00", "Na dúvida", "Não reescreva o texto do advogado por conta própria: sinalize ao Account Manager."],
        ["2:40", "O que é tese", "Tese é o tipo de causa que o escritório quer atrair. Abra um material de tese e mostre a régua de CPL."],
      ] },
    ver: [
      ["Tese · Previdenciário", "Público, dor e régua de CPL", "../tese-previdenciario/index.html", TESE("tese-previdenciario")],
      ["Tese · Trabalhista", "Público, dor e régua de CPL", "../tese-trabalhista/index.html", TESE("tese-trabalhista")],
      ["Tese · Bancário", "Público, dor e régua de CPL", "../tese-bancario/index.html", TESE("tese-bancario")],
    ],
    body: [
      P("A publicidade da advocacia segue o <b>Código de Ética da OAB</b> e o <b>Provimento 205/2021</b>. Anunciar é permitido, desde que o anúncio seja informativo e sóbrio. Quem assina a responsabilidade é o advogado, mas é a E3 que escreve o anúncio: por isso todo o time precisa conhecer as regras."),
      PROP(CARDS([
        ["Pode", "Conteúdo informativo e educativo; anúncio pago (impulsionamento); apresentar áreas de atuação; explicar direitos de forma geral.", "✓"],
        ["Não pode", "Prometer resultado; mercantilizar a advocacia; falar de valores, gratuidade, descontos ou forma de pagamento como apelo; ostentação; captação indevida de clientela.", "✕"],
      ])),
      NOTE("Na dúvida sobre um texto do advogado, não reescreva por conta própria: mantenha as palavras dele e sinalize o risco ao Account Manager."),
      H("Teses: o “produto” do escritório"),
      P("Tese é o tipo de causa que o escritório quer atrair (ex.: aposentadoria por invalidez, revisão de juros de financiamento, reajuste abusivo de plano de saúde). Cada tese tem um público, uma dor e um custo por lead diferentes."),
      LIST([
        "A E3 organiza as teses por área: bancário, cível, consumidor, criminal, empresarial, família, imobiliário, previdenciário, saúde, trabalhista e tributário.",
        "Cada tese tem uma <b>régua de CPL</b> (custo por lead) de referência. É ela que diz se uma campanha está saudável.",
        "No onboarding, o cliente define quais teses vão rodar, a verba de cada uma e a região dos anúncios.",
      ]),
      LINKS([["Materiais sobre Teses", L.teses]]),
    ],
    quiz: [
      { q: "Qual destes NÃO pode aparecer em um anúncio de advogado?", o: ["Uma explicação sobre um direito", "“Ganhe sua causa garantido”", "A área de atuação do escritório"], a: 1 },
      { q: "O que é uma tese, no dia a dia da E3?", o: ["O tipo de causa que o escritório quer atrair", "O trabalho de conclusão do advogado", "O contrato com a E3"], a: 0 },
      { q: "Para que serve a régua de CPL por tese?", o: ["Para definir o preço da E3", "Para saber se o custo por lead de uma campanha está saudável", "Para escolher a cor do anúncio"], a: 1 },
    ],
  },
  {
    id: "glossario", min: 6, title: "Glossário E3",
    goal: "Falar a língua do time desde a primeira semana.",
    roteiro: { d: "3 min", quem: "qualquer pessoa do squad", formato: "câmera, tom leve",
      topicos: [
        ["0:00", "Uma daily de mentira", "Narre uma daily curta usando os termos: “o CPL subiu, o SQL caiu, abri um PA e checo no D10”."],
        ["1:00", "Traduzindo", "Volte e explique cada termo que apareceu, em uma frase."],
        ["2:30", "Onde consultar", "Diga que o glossário completo está neste módulo e que perguntar é sempre melhor do que fingir que entendeu."],
      ] },
    body: [
      TABLE(["Termo", "O que significa"], [
        ["Lead", "Pessoa que demonstrou interesse e deixou contato (formulário ou WhatsApp)."],
        ["MQL / SQL", "Lead qualificado pelo marketing / lead qualificado para venda (pronto para conversar com o advogado)."],
        ["CPL · CPC · CTR · CPM", "Custo por lead · custo por clique · taxa de cliques · custo por mil impressões."],
        ["CAC", "Custo para adquirir um cliente (contrato) para o escritório."],
        ["BM e BM backup", "Business Manager do Meta. A BM backup da E3 garante acesso mesmo se a BM principal cair."],
        ["Tese", "Tipo de causa que o escritório quer atrair."],
        ["ICP", "Perfil do cliente ideal."],
        ["Onboarding / Kickoff", "Primeira reunião com o cliente e o período de implantação."],
        ["Offboarding", "Entrega final: resultado do período e próximos passos."],
        ["PA (plano de ação)", "Ação corretiva para um cliente, checada em 7, 14, 21 e 30 dias."],
        ["PDCA D1/D10", "Checagem um dia e dez dias depois de uma mudança de campanha."],
        ["SLA", "Prazo combinado de resposta ou entrega (ex.: 60 minutos no grupo)."],
        ["BSC", "Planilha de acompanhamento semanal, atualizada toda sexta."],
        ["PGM", "Mensagem fixada no grupo do cliente com as informações principais."],
        ["NPS", "Pesquisa mensal: de 0 a 10, quanto o cliente indicaria a E3."],
        ["Churn", "Cliente que cancelou."],
        ["Upsell / Cross-sell", "Vender um plano maior / vender outro produto para quem já é cliente."],
        ["Daily", "Reunião diária do squad, das 9h às 9h20."],
        ["Squad", "Pod com AM, GP e GT que cuida de uma carteira fixa de clientes."],
      ]),
    ],
    quiz: [
      { q: "O que é SQL?", o: ["Um banco de dados", "Lead qualificado para venda", "Um tipo de anúncio"], a: 1 },
      { q: "O que é churn?", o: ["Cliente que cancelou", "Cliente novo", "Campanha pausada"], a: 0 },
      { q: "Para que serve a BM backup da E3?", o: ["Guardar os criativos", "Garantir acesso aos anúncios mesmo se a BM principal cair", "Emitir nota fiscal"], a: 1 },
    ],
  },
];

const CHECKLIST = [
  "Recebi meus acessos: Hops, e-mail, WhatsApp da E3 e Meta Business",
  "Assisti à Apresentação da Empresa",
  "Li o Guia de Onboarding e a Ficha de Onboarding",
  "Acompanhei uma daily do meu squad",
  "Acompanhei uma reunião de onboarding de cliente",
  "Conheci a carteira do meu squad e os clientes em risco",
  "Comecei a trilha da minha função",
];

const TRILHAS = [
  ["Account Manager", "Relacionamento, retenção, estratégia e expansão da carteira.", "../trilha-account/index.html"],
  ["Gestor de Projetos", "Organização, prazos, grupos dos clientes e previsibilidade.", "../trilha-gestor-projetos/index.html"],
  ["Gestor de Tráfego", "Campanhas, criativos, otimização e análise de funil.", "../trilha-gestor-trafego/index.html"],
];

/* ─── HTML ─── */
const totalMin = MODULOS.reduce((a, m) => a + m.min, 0);
const quizHTML = (m) => `<div class="quiz" data-mod="${m.id}">
        <p class="quiz-h">Quiz do módulo <span>Acerte as 3 para concluir</span></p>
        ${m.quiz.map((q, i) => `<fieldset class="qz" data-a="${q.a}"><legend>${i + 1}. ${esc(q.q)}</legend>${q.o.map((o, j) => `<button type="button" data-i="${j}">${esc(o)}</button>`).join("")}</fieldset>`).join("\n        ")}
        <p class="quiz-r" aria-live="polite"></p>
      </div>`;

const modHTML = (m, i) => `<section class="page mod" id="${m.id}" data-n="${i + 1}">
      <header class="mod-h"><span class="mod-n">Módulo ${String(i + 1).padStart(2, "0")} · ${m.min} min</span><h2>${esc(m.title)}</h2><p class="goal">${esc(m.goal)}</p></header>
      ${ASSISTA(m)}
      <div class="mod-b">${m.body.join("\n      ")}${m.ver ? VER(m.ver) : ""}</div>
      ${quizHTML(m)}
    </section>`;

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Academia E3 — E3 Company</title>
<link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--o:#FF5F1F;--o2:#FF3300;--bg:#0d0a09;--card:#161211;--card2:#1c1715;--line:rgba(255,255,255,.07);--line2:rgba(255,255,255,.12);--mute:rgba(255,255,255,.55);--ok:#2fd27a;--d:'Bricolage Grotesque',sans-serif;--s:'DM Sans',sans-serif}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:90px}
body{background:var(--bg);color:#fff;font-family:var(--s);-webkit-font-smoothing:antialiased;line-height:1.55}
a{color:inherit}
.glow{position:fixed;border-radius:50%;filter:blur(130px);pointer-events:none;z-index:0}
.g1{top:-10%;left:12%;width:44vw;height:44vw;background:rgba(255,95,31,.14)}
.g2{bottom:-15%;right:8%;width:40vw;height:40vw;background:rgba(255,51,0,.09)}
.top{position:sticky;top:0;z-index:20;background:rgba(13,10,9,.85);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.top-in{max-width:1240px;margin:0 auto;padding:14px 28px;display:flex;align-items:center;gap:20px}
.top img{height:38px;display:block}
.back{color:var(--mute);text-decoration:none;font-size:.9rem}
.back:hover{color:var(--o)}
.tprog{margin-left:auto;display:flex;align-items:center;gap:12px;font-size:.85rem;color:var(--mute);min-width:260px}
.bar{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--o2),var(--o));border-radius:99px;transition:width .6s}
.wrap{position:relative;z-index:2;max-width:1240px;margin:0 auto;padding:44px 28px 90px;display:grid;grid-template-columns:260px 1fr;gap:40px}
.hero{grid-column:1/-1}
.hero .k{font-size:.78rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--o)}
.hero h1{font-family:var(--d);font-weight:800;font-size:clamp(2.6rem,6vw,4.2rem);letter-spacing:-.035em;line-height:1;margin-top:10px}
.hero h1 span{color:var(--o)}
.hero p{color:rgba(255,255,255,.7);font-size:1.1rem;max-width:68ch;margin-top:14px}
.how{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:24px}
.how div{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:14px 16px;font-size:.92rem;color:rgba(255,255,255,.75)}
.how b{display:block;font-family:var(--d);color:#fff;font-size:1rem;margin-bottom:2px}
aside{position:sticky;top:96px;align-self:start}
aside ol{list-style:none;display:flex;flex-direction:column;gap:4px;counter-reset:m}
aside a{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;text-decoration:none;font-size:.92rem;color:rgba(255,255,255,.72);border:1px solid transparent}
aside a:hover{background:var(--card);color:#fff}
aside a.on{background:var(--card);border-color:var(--line2);color:#fff}
aside .dot{flex:0 0 auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:.72rem;font-weight:800;border:1px solid var(--line2);color:var(--mute)}
aside a.done .dot{background:var(--ok);border-color:var(--ok);color:#06210f}
.mods{display:flex;flex-direction:column;gap:28px;min-width:0}
.mod{border:1px solid var(--line);border-radius:22px;background:rgba(255,255,255,.015);padding:34px 36px}
.mod.done{border-color:rgba(47,210,122,.35)}
.mod-n{font-size:.78rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--o)}
.mod-h h2{font-family:var(--d);font-weight:800;font-size:2rem;letter-spacing:-.02em;line-height:1.1;margin-top:6px}
.goal{color:var(--mute);margin-top:6px}
.mod-b{margin-top:22px;display:flex;flex-direction:column;gap:14px}
.mod-b p{color:rgba(255,255,255,.8);font-size:1.02rem}
.mod-b p b{color:#fff}
.mod-b h3{font-family:var(--d);font-weight:800;font-size:1.3rem;letter-spacing:-.01em;margin-top:10px}
.lst{list-style:none;display:flex;flex-direction:column;gap:8px}
.lst li{position:relative;padding-left:20px;color:rgba(255,255,255,.8)}
.lst li::before{content:"";position:absolute;left:2px;top:.62em;width:8px;height:8px;border-radius:50%;background:var(--o)}
.lst b{color:#fff}
.stats{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line2);border-radius:16px;overflow:hidden}
.stats div{padding:18px 14px;text-align:center;border-right:1px solid var(--line)}
.stats div:last-child{border-right:0}
.stats b{display:block;font-family:var(--d);font-weight:800;font-size:2rem;color:var(--o);letter-spacing:-.02em}
.stats span{font-size:.88rem;color:var(--mute)}
.cards{display:grid;gap:12px}
.cards.c2{grid-template-columns:repeat(2,1fr)}
.cards.c3{grid-template-columns:repeat(3,1fr)}
.card{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:16px 18px}
.card .ck{display:inline-block;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--o);margin-bottom:6px}
.card h4{font-family:var(--d);font-weight:700;font-size:1.08rem;line-height:1.25}
.card p{font-size:.93rem!important;color:rgba(255,255,255,.68)!important;margin-top:5px}
.steps{list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:0;border-left:2px solid rgba(255,95,31,.35);margin-left:12px}
.steps li{counter-increment:s;position:relative;padding:0 0 16px 26px}
.steps li::before{content:counter(s);position:absolute;left:-13px;top:0;width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,var(--o),var(--o2));font-size:.75rem;font-weight:800;display:grid;place-items:center}
.steps b{display:block;font-family:var(--d);font-size:1.05rem}
.steps span{color:rgba(255,255,255,.7);font-size:.95rem}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
table{width:100%;border-collapse:collapse;font-size:.93rem}
th{text-align:left;font-size:.74rem;letter-spacing:.1em;text-transform:uppercase;color:var(--o);padding:11px 14px;background:var(--card)}
td{padding:11px 14px;border-top:1px solid var(--line);color:rgba(255,255,255,.78);vertical-align:top}
td:first-child{color:#fff;font-weight:600;white-space:nowrap}
.tip{border-left:3px solid var(--o);background:rgba(255,95,31,.07);border-radius:0 12px 12px 0;padding:12px 16px;color:rgba(255,255,255,.85);font-size:.96rem}
.prop{position:relative;border:1px dashed rgba(255,200,80,.55);background:rgba(255,200,80,.05);border-radius:16px;padding:30px 16px 16px;display:flex;flex-direction:column;gap:12px}
.prop-k{position:absolute;top:10px;left:16px;font-size:.68rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#ffc850}
.links{display:flex;flex-wrap:wrap;gap:8px}
.links a{font-size:.88rem;font-weight:700;color:var(--o);text-decoration:none;border:1px solid rgba(255,95,31,.45);background:rgba(255,95,31,.08);padding:7px 14px;border-radius:999px}
.links a:hover{background:rgba(255,95,31,.16)}
.assista{margin-top:22px;display:flex;flex-direction:column;gap:12px}
.as-k{font-size:.72rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--o)}
.vid{position:relative;display:block;width:100%;aspect-ratio:16/9;border:1px solid var(--line2);border-radius:18px;overflow:hidden;background:#000;cursor:pointer;padding:0;font:inherit;color:#fff;text-align:left}
.vid img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55;transition:opacity .25s,transform .4s}
.vid::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.85),transparent 55%)}
.vid:hover img{opacity:.7;transform:scale(1.02)}
.vid-pl{position:absolute;z-index:1;left:50%;top:50%;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,var(--o),var(--o2));box-shadow:0 10px 40px rgba(255,95,31,.45);transition:transform .2s}
.vid:hover .vid-pl{transform:scale(1.08)}
.vid-pl svg{width:30px;height:30px;margin-left:4px}
.vid-t{position:absolute;z-index:1;left:22px;bottom:18px;right:22px}
.vid-t b{display:block;font-family:var(--d);font-size:1.3rem;font-weight:800}
.vid-t span{font-size:.88rem;color:rgba(255,255,255,.7)}
.vid:focus-visible{outline:2px solid var(--o);outline-offset:3px}
iframe.vid-f{width:100%;aspect-ratio:16/9;border:0;border-radius:18px;background:#000;display:block}
.vxs{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.vx{display:flex;flex-direction:column;gap:6px}
.vx-k{font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.vx .vid{border-radius:14px}.vx .vid-pl{top:38%;width:50px;height:50px;margin:-25px 0 0 -25px}.vx .vid-pl svg{width:22px;height:22px}.vx .vid-t b{font-size:1rem}.vx iframe.vid-f{border-radius:14px}
.todo{border:1px dashed rgba(255,95,31,.45);background:rgba(255,95,31,.05);border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;gap:10px}
.todo-h{display:flex;gap:14px;align-items:center}
.todo-ic{flex:0 0 auto;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(255,95,31,.15);color:var(--o)}
.todo-ic svg{width:22px;height:22px}
.todo-h b{display:block;font-family:var(--d);font-size:1.1rem}
.todo-h span{font-size:.88rem;color:var(--mute)}
.todo>p{color:rgba(255,255,255,.7);font-size:.95rem}
.todo summary{cursor:pointer;font-weight:700;color:var(--o);font-size:.92rem;list-style:none}
.todo summary::-webkit-details-marker{display:none}
.todo summary::before{content:"+ "}
.todo details[open] summary::before{content:"− "}
.rot{list-style:none;display:flex;flex-direction:column;gap:10px;margin-top:12px}
.rot li{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:start}
.rot-tm{font-family:var(--d);font-weight:800;color:var(--o);font-size:.95rem;padding-top:1px}
.rot b{font-size:.98rem}
.rot p{font-size:.92rem;color:rgba(255,255,255,.7);margin-top:2px}
.rot-dica{margin-top:12px;font-size:.88rem;color:var(--mute);border-top:1px solid var(--line);padding-top:10px}
.ver{margin-top:10px;display:flex;flex-direction:column;gap:10px}
.ver-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.vc{display:flex;flex-direction:column;text-decoration:none;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card);transition:border-color .2s,transform .2s}
.vc:hover{border-color:rgba(255,95,31,.55);transform:translateY(-2px)}
.vc img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;border-bottom:1px solid var(--line)}
.vc-t{font-family:var(--d);font-weight:700;font-size:1rem;padding:10px 14px 0}
.vc-s{font-size:.85rem;color:var(--mute);padding:2px 14px 12px}
.quiz{margin-top:26px;border-top:1px solid var(--line2);padding-top:22px;display:flex;flex-direction:column;gap:14px}
.quiz-h{font-family:var(--d);font-weight:800;font-size:1.2rem}
.quiz-h span{font-family:var(--s);font-weight:500;font-size:.88rem;color:var(--mute);margin-left:8px}
.qz{border:0;display:flex;flex-direction:column;gap:7px}
.qz legend{font-weight:700;margin-bottom:8px}
.qz button{text-align:left;font:inherit;font-size:.95rem;color:rgba(255,255,255,.85);background:var(--card);border:1px solid var(--line2);border-radius:12px;padding:10px 14px;cursor:pointer;transition:.2s}
.qz button:hover{border-color:rgba(255,95,31,.5)}
.qz button.right{border-color:var(--ok);background:rgba(47,210,122,.12);color:#fff}
.qz button.wrong{border-color:#ff5a5a;background:rgba(255,90,90,.1)}
.quiz-r{font-weight:700;min-height:1.4em}
.quiz-r.ok{color:var(--ok)}
.final{border:1px solid rgba(255,95,31,.4);border-radius:22px;padding:34px 36px;background:radial-gradient(ellipse 80% 60% at 100% 0%,rgba(255,95,31,.18),transparent 65%),var(--card)}
.final h2{font-family:var(--d);font-weight:800;font-size:2rem;letter-spacing:-.02em}
.final>p{color:var(--mute);margin-top:6px}
.tr{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:20px}
.tr a{text-decoration:none;border:1px solid var(--line2);border-radius:16px;padding:18px;background:rgba(0,0,0,.25);transition:.2s}
.tr a:hover{border-color:var(--o)}
.tr b{display:block;font-family:var(--d);font-size:1.15rem}
.tr span{font-size:.9rem;color:var(--mute)}
.chk{list-style:none;display:flex;flex-direction:column;gap:8px;margin-top:14px}
.chk label{display:flex;gap:12px;align-items:flex-start;cursor:pointer;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:rgba(0,0,0,.2)}
.chk input{accent-color:var(--o);width:18px;height:18px;margin-top:3px}
.final h3{font-family:var(--d);font-weight:800;font-size:1.25rem;margin-top:28px}
.done-badge{display:none;margin-top:18px;padding:14px 18px;border-radius:14px;background:rgba(47,210,122,.12);border:1px solid rgba(47,210,122,.4);font-weight:700}
.done-badge.on{display:block}
footer{position:relative;z-index:2;text-align:center;color:rgba(255,255,255,.3);font-size:.82rem;padding:0 28px 40px}
@media(max-width:980px){.wrap{grid-template-columns:1fr}aside{display:none}.how,.tr,.cards.c3{grid-template-columns:1fr}}
@media(max-width:640px){.cards.c2,.stats,.vxs{grid-template-columns:1fr}.vid-pl{top:38%;width:56px;height:56px;margin:-28px 0 0 -28px}.vid-t b{font-size:1.05rem}.stats div{border-right:0;border-bottom:1px solid var(--line)}.mod,.final{padding:24px 20px}.tprog{min-width:0}.tprog span{display:none}}
</style></head>
<body>
<span class="glow g1"></span><span class="glow g2"></span>
<header class="top"><div class="top-in">
  <a href="../index.html"><img src="${LOGO_URI}" alt="E3 Company"/></a>
  <a class="back" href="../index.html#comece">← Voltar ao Hub</a>
  <div class="tprog"><span class="bar"><i id="bar"></i></span><span id="ptxt">0 de ${MODULOS.length}</span></div>
</div></header>
<div class="wrap">
  <section class="hero">
    <p class="k">Comece aqui · integração</p>
    <h1>Academia <span>E3</span></h1>
    <p>Bem-vindo à E3 Company. Em cerca de ${Math.round(totalMin / 10) * 10} minutos você entende a empresa, a cultura, quem faz o quê, os produtos, a jornada do cliente, as ferramentas e as regras da advocacia. No fim, escolhe a trilha de 90 dias da sua função.</p>
    <div class="how">
      <div><b>1 · Leia o módulo</b>Na ordem, de 6 a 15 minutos cada. Quando houver vídeo, assista antes.</div>
      <div><b>2 · Faça o quiz</b>Três perguntas. Acertou as três, o módulo fica concluído.</div>
      <div><b>3 · Siga para a sua trilha</b>Account, Projetos ou Tráfego, com o seu líder.</div>
    </div>
  </section>
  <aside><ol>
    ${MODULOS.map((m, i) => `<li><a href="#${m.id}" data-m="${m.id}"><span class="dot">${i + 1}</span>${esc(m.title)}</a></li>`).join("\n    ")}
    <li><a href="#proximos"><span class="dot">✓</span>Próximos passos</a></li>
  </ol></aside>
  <div class="mods">
    ${MODULOS.map(modHTML).join("\n    ")}
    <section class="final" id="proximos">
      <h2>Próximos passos</h2>
      <p>Terminou os módulos? Agora é a formação da sua função, com o seu líder acompanhando.</p>
      <div class="tr">${TRILHAS.map(([t, d, h]) => `<a href="${h}"><b>${t}</b><span>${d}</span></a>`).join("")}</div>
      <h3>Checklist da primeira semana</h3>
      <ul class="chk">${CHECKLIST.map((c, i) => `<li><label><input type="checkbox" data-c="${i}"/><span>${esc(c)}</span></label></li>`).join("")}</ul>
      <div class="done-badge" id="doneBadge">Academia concluída. Mostre esta tela ao seu líder e comece a sua trilha.</div>
    </section>
  </div>
</div>
<footer>E3 Company · Academia E3 · uso interno. O progresso fica salvo só neste navegador.</footer>
<script>
(function(){
  var KEY = "e3-academia-v1", CKEY = "e3-academia-check-v1", N = ${MODULOS.length};
  function load(k){ try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch(e){ return {}; } }
  function save(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  var done = load(KEY), chk = load(CKEY);
  function paint(){
    var n = 0;
    document.querySelectorAll(".mod").forEach(function(s){
      var ok = !!done[s.id]; if (ok) n++;
      s.classList.toggle("done", ok);
      var a = document.querySelector('aside a[data-m="' + s.id + '"]'); if (a) a.classList.toggle("done", ok);
      var r = s.querySelector(".quiz-r");
      if (ok && r && !r.textContent) { r.textContent = "Módulo concluído ✓"; r.className = "quiz-r ok"; }
    });
    document.getElementById("bar").style.width = (n / N * 100) + "%";
    document.getElementById("ptxt").textContent = n + " de " + N + " módulos";
    document.getElementById("doneBadge").classList.toggle("on", n === N);
  }
  document.querySelectorAll(".quiz").forEach(function(qz){
    var mod = qz.dataset.mod, r = qz.querySelector(".quiz-r");
    qz.querySelectorAll(".qz").forEach(function(f){
      f.addEventListener("click", function(ev){
        var b = ev.target.closest("button"); if (!b) return;
        f.querySelectorAll("button").forEach(function(x){ x.classList.remove("right", "wrong"); });
        var right = +b.dataset.i === +f.dataset.a;
        b.classList.add(right ? "right" : "wrong");
        f.dataset.ok = right ? "1" : "";
        var all = [].every.call(qz.querySelectorAll(".qz"), function(x){ return x.dataset.ok === "1"; });
        var answered = [].filter.call(qz.querySelectorAll(".qz"), function(x){ return x.querySelector(".right,.wrong"); }).length;
        if (all) { done[mod] = true; save(KEY, done); r.textContent = "Mandou bem! Módulo concluído ✓"; r.className = "quiz-r ok"; paint(); }
        else if (!right) { r.textContent = "Ainda não. Releia o módulo e tente de novo."; r.className = "quiz-r"; }
        else { r.textContent = answered + " de 3 respondidas."; r.className = "quiz-r"; }
      });
    });
  });
  /* vídeo: só carrega o player do YouTube quando a pessoa clica */
  document.querySelectorAll("button.vid").forEach(function(b){
    b.addEventListener("click", function(){
      var f = document.createElement("iframe");
      f.className = "vid-f"; f.src = b.dataset.src; f.title = b.getAttribute("aria-label");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      b.replaceWith(f);
    });
  });
  document.querySelectorAll(".chk input").forEach(function(c){
    c.checked = !!chk[c.dataset.c];
    c.addEventListener("change", function(){ chk[c.dataset.c] = c.checked; save(CKEY, chk); });
  });
  /* busca do Hub abre "#p=N": rola até o módulo N */
  var m = location.hash.match(/^#p=(\\d+)/);
  if (m) { var s = document.querySelectorAll("section.page")[+m[1] - 1]; if (s) setTimeout(function(){ s.scrollIntoView(); }, 50); }
  /* destaca o módulo visível no menu lateral */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) {
      document.querySelectorAll("aside a").forEach(function(a){ a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
    } }); }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".mod,.final").forEach(function(s){ io.observe(s); });
  }
  paint();
})();
</script>
</body></html>`;

/* Índice dos módulos, usado pelo Hub (tela Aprender) para listar e mostrar o progresso. */
export const ACADEMIA_MODULOS = MODULOS.map(({ id, title, min }) => ({ id, title, min }));

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const outDir = join(distRoot, "academia");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html, "utf8");
  /* capas dos decks (PNG em assets/thumbs, geradas a partir do 1º slide) */
  const thumbsSrc = fileURLToPath(new URL("../assets/thumbs", import.meta.url));
  mkdirSync(join(outDir, "thumbs"), { recursive: true });
  const decks = [...new Set(MODULOS.flatMap((m) => (m.ver || []).map((v) => v[3]).filter((x) => x.startsWith("./thumbs/"))))];
  for (const d of decks) copyFileSync(join(thumbsSrc, d.slice(9)), join(outDir, d.slice(2)));
  console.log("academia/index.html:", MODULOS.length, "módulos");
}
