// Guias em PDF da página de Cursos: fonte única para o card, a cópia do arquivo e a busca.
//
// Para adicionar um guia:
//   1. coloque o PDF em assets/pdf/<arquivo>.pdf
//   2. rode: python3 scripts/pdf-pages.py assets/pdf/<arquivo>.pdf assets/pdf/<arquivo>.pages.json "Título pág. 1" ...
//   3. inclua um item abaixo — card em Cursos, cópia do PDF e índice de busca saem sozinhos.
export const GUIAS = [
  { label: "Guia de Onboarding", sub: "PDF · 9 páginas · do formulário ao kickoff", file: "guia-onboarding-e3.pdf" },
  { label: "Ficha de Onboarding", sub: "PDF · modelo explicado, campo a campo", file: "ficha-onboarding-modelo.pdf" },
];

/** O texto pré-extraído de cada PDF fica ao lado dele, com o mesmo nome e extensão .pages.json. */
export const pagesFile = (g) => g.file.replace(/\.pdf$/i, ".pages.json");
