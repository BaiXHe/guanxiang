import struct,zipfile,re,sys
from pathlib import Path
base_apk, dex_path, assets_path, output = sys.argv[1:]
assets=Path(assets_path)
assert len(list((assets/'ziwei/readings').glob('*.js')))==924
def manifest(data):
 b=bytearray(data)
 u16=lambda i:struct.unpack_from('<H',b,i)[0]
 u32=lambda i:struct.unpack_from('<I',b,i)[0]
 i=8;changed=set()
 while i<len(b):
  t,head,size=struct.unpack_from('<HHI',b,i)
  if t==1:
   n=u32(i+8);utf8=u32(i+16)&256;start=i+u32(i+20)
   strings=[]; locations=[]
   for j in range(n):
    p=start+u32(i+head+j*4)
    if utf8:
     p+=2 if b[p]&128 else 1
     l=b[p]; p+=1
     if l&128:l=(l&127)*256+b[p];p+=1
     enc='utf8'
    else:
     l=u16(p)*2;p+=2;enc='utf-16le'
    strings.append(b[p:p+l].decode(enc));locations.append((p,l,enc))
  if t==0x102 and strings[u32(i+20)]=='manifest':
   a=i+16+u16(i+24)
   for j in range(u16(i+28)):
    at=a+j*u16(i+26);name=strings[u32(at+4)];v=u32(at+16)
    if name=='versionCode':struct.pack_into('<I',b,at+16,4);print('versionCode',v,'->',4);changed.add(name)
    if name=='versionName':
     assert strings[v]=='1.0'
     p,l,enc=locations[v];b[p:p+l]='1.1'.encode(enc);changed.add(name)
    if name=='package':assert strings[v]=='com.nishi.guanxiang';changed.add(name)
  i+=size
 assert len(changed)==3
 return b
with zipfile.ZipFile(base_apk) as src,zipfile.ZipFile(output,'w') as dst:
 for info in src.infolist():
  name=info.filename
  if re.match(r'META-INF/(?:MANIFEST.MF|[^/]+\.(?:RSA|DSA|EC|SF))$',name,re.I) or name=='assets/index.html':continue
  data=Path(dex_path).read_bytes() if name=='classes.dex' else src.read(name)
  dst.writestr(info,manifest(data) if name=='AndroidManifest.xml' else data)
 page=(assets/'index.html').read_text(encoding='utf-8')
 panel=Path(__file__).with_name('course-panel.js').read_text(encoding='utf-8')
 anchor="const note=data.notes[number-1];"
 assert page.count(anchor)==1 and page.count('function result(record){')==1
 page=page.replace(anchor,"container.append(coursePanel(number,moving,label==='变卦'));\n  " + anchor)
 page=page.replace('function result(record){',panel+'\nfunction result(record){')
 library=Path(__file__).with_name('ni-library.js').read_text(encoding='utf-8')
 reader_anchor="const reader=$('#reader');"
 assert page.count(reader_anchor)==1
 page=page.replace(reader_anchor,library+'\n'+reader_anchor)
 for f in assets.rglob('*'):
  if f==assets/'index.html':
   dst.writestr('assets/index.html',page.encode('utf-8'),compress_type=zipfile.ZIP_DEFLATED)
  elif f.is_file():dst.write(f,'assets/'+str(f.relative_to(assets)),compress_type=zipfile.ZIP_DEFLATED,compresslevel=4)
