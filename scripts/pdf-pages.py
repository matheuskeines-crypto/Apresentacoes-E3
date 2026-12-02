"""Extrai o texto de um PDF, página a página, para o índice de busca do Hub.
A build da Vercel não lê PDF, então isso roda uma vez, localmente, e o JSON é versionado.

  python3 scripts/pdf-pages.py <arquivo.pdf> <saida.json> ["Título da pág. 1" "Título da pág. 2" ...]

Os títulos são opcionais; quando existem, o texto que vem antes do título (rótulos com
letras espaçadas, cabeçalhos) é cortado. Cabeçalhos e rodapés repetidos de cada documento
podem ser ajustados à mão no JSON depois."""
import json
import re
import sys

import fitz  # PyMuPDF

src, out, *titulos = sys.argv[1:]
pages = []
for i, page in enumerate(fitz.open(src), 1):
    t = re.sub(r"\s+", " ", page.get_text()).strip()
    h = titulos[i - 1] if i <= len(titulos) else ""
    if h:
        k = t.find(h)
        if 0 < k < 60:
            t = t[k:]
    pages.append({"n": i, "h": h, "t": t})
json.dump(pages, open(out, "w"), ensure_ascii=False, indent=0)
print(f"{len(pages)} página(s), {sum(len(p['t']) for p in pages)} caracteres -> {out}")
