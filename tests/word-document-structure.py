"""Validate native OOXML and financial content against synthetic PDF references."""
import sys,zipfile,re,json,xml.etree.ElementTree as ET
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'test-results/word-frames')
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
cases=json.loads((root/'reference.json').read_text(encoding='utf-8'))
for case in cases:
 p=root/(case['id']+'.docx')
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None,p.name
  for name in z.namelist():
   if name.endswith(('.xml','.rels')): ET.fromstring(z.read(name))
   if name.endswith('.rels'): assert b'TargetMode="External"' not in z.read(name),name
  xml=ET.fromstring(z.read('word/document.xml'));text=''.join(xml.itertext())
  assert len(xml.findall('.//w:sectPr',ns))==1,p.name
  assert len(xml.findall('.//w:pageBreakBefore',ns))==case['pages']-1,p.name
  assert xml.findall('.//w:t',ns) and xml.findall('.//w:framePr',ns),p.name
  assert not z.namelist().count('word/vbaProject.bin'),p.name
  if case['id'].startswith('amortization'):
   rows=xml.findall('.//w:tr',ns);expected=120 if case['id'].endswith('long') else 12
   assert len(rows)==expected+case['pages'],(p.name,len(rows))
   # Last scheduled balance must be exactly zero; all rows are native editable cells.
   last=rows[-1].findall('./w:tc',ns)[-1];assert 'RD$ 0.00'==''.join(last.itertext()).strip(),p.name
  if case['id'].startswith('promissory'):
   assert 'TERCERO:' in text and 'OCTAVO:' in text and 'CE47A-108257' in text,p.name
   assert ('LUIS PRUEBA' in text)==case['id'].endswith('double'),p.name
  assert 'ANA MARIA PRUEBA' in text,p.name
 print('PASS',p.name,case['pages'],'planned pages, editable native text/tables')
