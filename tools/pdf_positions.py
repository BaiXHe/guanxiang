"""Generate per-page glyph maps from bundled PDFs with PyMuPDF."""
import json
import sys
import zipfile
from pathlib import Path
import fitz

output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(sys.argv[1]) as apk:
    for name in apk.namelist():
        if not name.startswith('assets/pdf/') or not name.endswith('.pdf'):
            continue
        book = Path(name).stem
        with fitz.open('pdf', apk.read(name)) as doc:
            for page in doc:
                rows = []
                for block in page.get_text('rawdict', flags=fitz.TEXTFLAGS_RAWDICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
                    for line in block.get('lines', []):
                        chars = [c for span in line['spans'] for c in span['chars'] if c['c'].strip()]
                        if not chars:
                            continue
                        boxes = []
                        for c in chars:
                            rect = fitz.Rect(c['bbox']) * page.rotation_matrix
                            boxes.extend(round(v * 10000 / dim) for v,dim in zip(rect, [page.rect.width,page.rect.height]*2))
                        rows.append([''.join(c['c'] for c in chars),boxes])
                key = f'{book}-{page.number+1}'
                payload = json.dumps(rows, ensure_ascii=True, separators=(',', ':'))
                (output / (key+'.js')).write_text(f'window.pdfPositions("{key}",{payload});',encoding='utf8')
