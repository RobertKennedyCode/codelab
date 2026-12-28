"""Liga ao catálogo toda página da raiz que ainda não está ligada: python3 -I scripts/integrar.py"""
import pathlib, re

cat = pathlib.Path('src/dados/catalogo.ts')
s = cat.read_text()
novas = []
for ident in re.findall(r"\bid: '([^']+)',", s):
    bloco = re.search(r"\{[^{}]*id: '%s',[^{}]*\}" % ident, s).group(0)
    if 'pagina:' not in bloco and pathlib.Path(f'{ident}.html').exists():
        s = s.replace(f"id: '{ident}',", f"id: '{ident}', pagina: '{ident}.html',", 1)
        novas.append(ident)
cat.write_text(s)
print(len(novas), 'ligadas:', ' '.join(novas))
