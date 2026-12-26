#!/usr/bin/env python3
"""Gera src/dados/bncc.ts a partir do PDF oficial da BNCC (versão final, com EI e EF).

Uso: python3 -I scripts/gerar-bncc.py caminho/bncc.pdf
Requer pypdf e pdfplumber. Fonte:
https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf

Cada tabela ocupa duas páginas: a par traz unidade temática e objetos; a ímpar,
as habilidades. As linhas das duas têm a mesma altura e são pareadas.
"""
import io
import json
import logging
import re
import sys
from pathlib import Path

import pdfplumber
import pypdf

logging.disable(logging.WARNING)

PARES = [302, 304, 306, 308, 310, 312, 314, 316, 318, 320, 346, 348, 350, 352]
ESPERADO = {  # contagens conferidas contra a numeração dos códigos no documento
    ('MA', 6): 34, ('MA', 7): 37, ('MA', 8): 27, ('MA', 9): 23,
    ('CI', 6): 14, ('CI', 7): 16, ('CI', 8): 16, ('CI', 9): 17,
}
CODIGO = re.compile(r'\((EF0([6-9])(MA|CI)\d\d)\)')


def texto_celula(pagina, caixa):
    return pagina.crop(caixa, strict=False).extract_text() or '' if caixa else ''


def limpar(texto):
    return ' '.join(texto.split())


def expoentes(texto):
    """O PDF perde o sobrescrito na extração (ax2 -> ax²)."""
    return re.sub(r'\bax2\b', 'ax²', texto)


def objetos(texto):
    """Um objeto por item: linha que começa com maiúscula abre um novo."""
    itens = []
    for linha in texto.split('\n'):
        linha = limpar(linha)
        if not linha:
            continue
        aberto = itens and (itens[-1].count('(') > itens[-1].count(')')
                            or re.search(r'(\b(e|de|da|do|das|dos|na|no|em|com)|\bSistema|[,:])$', itens[-1]))
        if itens and (not linha[0].isupper() or aberto):
            itens[-1] += ' ' + linha
        else:
            itens.append(linha)
    return '; '.join(itens)


def extrair(caminho):
    leitor = pypdf.PdfReader(caminho, strict=False)
    recorte = pypdf.PdfWriter()
    for n in PARES:
        recorte.add_page(leitor.pages[n - 1])
        recorte.add_page(leitor.pages[n])
    memoria = io.BytesIO()
    recorte.write(memoria)
    habilidades = {}
    unidade = None
    with pdfplumber.open(memoria) as pdf:
        for i, n in enumerate(PARES):
            esquerda, direita = pdf.pages[2 * i], pdf.pages[2 * i + 1]
            te = max(esquerda.find_tables(), key=lambda t: len(t.rows))
            td = max(direita.find_tables(), key=lambda t: len(t.rows))
            assert len(te.rows) == len(td.rows), f'linhas não batem na página {n}'
            for re_, rd in zip(te.rows[1:], td.rows[1:]):
                assert abs(re_.bbox[1] - rd.bbox[1]) < 2, f'linha desalinhada na página {n}'
                u = limpar(texto_celula(esquerda, re_.cells[0]))
                unidade = u or unidade
                obj = objetos(texto_celula(esquerda, re_.cells[1]))
                bruto = max((texto_celula(direita, c) for c in rd.cells if c), key=len)
                partes = CODIGO.split(bruto)
                assert not partes[0].strip(), f'texto antes do código na página {n}: {partes[0]!r}'
                for j in range(1, len(partes), 4):
                    codigo, ano, sigla, corpo = partes[j:j + 4]
                    assert codigo not in habilidades, f'código repetido: {codigo}'
                    habilidades[codigo] = {
                        'codigo': codigo,
                        'ano': int(ano),
                        'componente': 'Matemática' if sigla == 'MA' else 'Ciências',
                        'unidadeTematica': unidade,
                        'objeto': expoentes(obj),
                        'texto': expoentes(limpar(corpo)),
                    }
    for (sigla, ano), total in ESPERADO.items():
        codigos = sorted(c for c in habilidades if c[2:6] == f'0{ano}{sigla}')
        assert codigos == [f'EF0{ano}{sigla}{k:02d}' for k in range(1, total + 1)], (sigla, ano, codigos)
    return sorted(habilidades.values(), key=lambda h: (h['ano'], h['componente'] != 'Matemática', h['codigo']))


def main():
    lista = extrair(sys.argv[1])
    destino = Path(__file__).resolve().parent.parent / 'src' / 'dados' / 'bncc.ts'
    corpo = ',\n'.join('  ' + json.dumps(h, ensure_ascii=False) for h in lista)
    destino.write_text(
        '// Gerado por scripts/gerar-bncc.py a partir do PDF oficial da BNCC. Não editar à mão.\n'
        "import type { HabilidadeBncc } from './tipos';\n\n"
        f'export const HABILIDADES: HabilidadeBncc[] = [\n{corpo},\n];\n', encoding='utf-8')
    print(len(lista), 'habilidades em', destino)


if __name__ == '__main__':
    main()
