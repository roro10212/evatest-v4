#!/usr/bin/env python3
"""Deja en blanco un FU Reevaluación 2012 (campos de formulario de Word): desmarca casillas y vacía textos.
Uso: python3 scripts/preparar_plantilla_fu.py ORIGINAL.docx public/plantillas/FU_Reevaluacion_XX_2012.docx
Necesario si el original trae datos de un caso anterior (p. ej. el FU DI)."""
import re, sys, zipfile
src, dst = sys.argv[1], sys.argv[2]
zin = zipfile.ZipFile(src)
x = zin.read('word/document.xml').decode('utf8')
pat = re.compile(r'(<w:fldChar w:fldCharType="begin">\s*<w:ffData>.*?</w:ffData></w:fldChar>)(.*?)(<w:fldChar w:fldCharType="end"/>)', re.S)
def limpiar(m):
    head, body, tail = m.groups()
    if '<w:checkBox' in head:
        head = re.sub(r'<w:checked(?: w:val="[^"]*")?/>', '', head)
        head = re.sub(r'(<w:default w:val=")[^"]*("/>)', r'\g<1>0\2', head)
        # resultado visual (glifo) -> casilla vacía
        body = re.sub(r'(<w:t[^>]*>)[☒☑✓xX]?(</w:t>)', lambda k: k.group(0), body)
        return head + body + tail
    head = re.sub(r'(<w:textInput>.*?<w:default w:val=")[^"]*(")', r'\g<1>\2', head, flags=re.S)
    i = body.find('fldCharType="separate"')
    if i >= 0:
        rest = re.sub(r'(<w:t(?: [^>]*)?>)[^<]*(</w:t>)', r'\1\2', body[i:])
        body = body[:i] + rest
    return head + body + tail
x2 = pat.sub(limpiar, x)
zo = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    zo.writestr(it, x2.encode('utf8') if it.filename == 'word/document.xml' else zin.read(it.filename))
zo.close()
print('listo:', dst)
