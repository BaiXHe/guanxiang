"""Reproduce the signed preview from the v1.1 release without a private key."""
import base64
import hashlib
import json
from pathlib import Path
import struct
import sys
import zipfile
import zlib

ROOT = Path(__file__).parent
BASE = '62cf825625081bf3eea9bda1a3f42fac1a39d41c6c6bd8f6096249a85726089f'
OLD = 'com.nishi.guanxiang'.encode('utf-16le')
NEW = 'com.nishi.gxtianji1'.encode('utf-16le')


def manifest(blob):
    # Preserve the fully qualified StorageApp class. Only the app ID changes.
    assert blob.count(OLD + bytes(2)) == 1
    b = bytearray(blob.replace(OLD + bytes(2), NEW + bytes(2)))
    pool = struct.unpack_from('<I', b, 12)[0]
    pos = b.index(b'\x02\x00' + '观象'.encode('utf-16le') + bytes(2))
    assert pos == pool
    b[pos:pos+6] = b'\x06\x00' + '观象·倪师版'.encode('utf-16le')
    struct.pack_into('<I', b, 4, len(b))
    struct.pack_into('<I', b, 12, pool + 8)
    # Version fields in the pinned 1.1 binary AndroidManifest.
    assert b.count('1.1'.encode('utf-16le')) == 1
    b = b.replace('1.1'.encode('utf-16le'), '1.2'.encode('utf-16le'))
    start = pool + 16
    while start < len(b):
        kind, _, size = struct.unpack_from('<HHI', b, start)
        if kind == 0x102:
            attr = start + 16 + struct.unpack_from('<H', b, start + 24)[0]
            assert struct.unpack_from('<I', b, attr + 4)[0] == 6
            assert struct.unpack_from('<I', b, attr + 16)[0] == 4
            struct.pack_into('<I', b, attr + 16, 5)
            return b
        start += size
    raise ValueError('Missing manifest element')


def home(blob):
    page = blob.decode()
    panel = (ROOT / 'course-panel.js').read_text(encoding='utf8')
    library = (ROOT / 'ni-library.js').read_text(encoding='utf8')
    anchor = "const note=data.notes[number-1];"
    result = 'function result(record){'
    reader = "const reader=$('#reader');"
    assert all(page.count(a) == 1 for a in (anchor, result, reader))
    page = page.replace(anchor, "container.append(coursePanel(number,moving,label==='变卦'));\n  " + anchor)
    return page.replace(result, panel + '\n' + result).replace(reader, library + '\n' + reader).encode()


def unsigned(src, dst):
    with open(src, 'rb') as f, zipfile.ZipFile(f) as z, zipfile.ZipFile(dst, 'w') as out:
        assert digest(src) == BASE
        # Keep original compressed data, independent of the build machine's zlib.
        for entry in z.infolist():
            name = entry.filename
            if name.startswith('META-INF/'):
                continue
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            info.header_offset = out.fp.tell()
            if name in ('AndroidManifest.xml', 'resources.arsc', 'assets/index.html'):
                data = z.read(entry)
                if name == 'AndroidManifest.xml':
                    data = manifest(data)
                elif name == 'resources.arsc':
                    data = data.replace(OLD, NEW)
                else:
                    data = home(data)
                info.file_size = len(data)
                info.CRC = zipfile.crc32(data)
            else:
                info.file_size, info.CRC = entry.file_size, entry.CRC
                info.compress_type = entry.compress_type
                f.seek(entry.header_offset + 26)
                skip = sum(struct.unpack('<HH', f.read(4)))
                f.seek(skip, 1)
                data = f.read(entry.compress_size)
            info.compress_size = len(data)
            if not info.compress_type:
                pad = -(info.header_offset + len(info.FileHeader())) % 4
                if pad:
                    info.extra = struct.pack('<HH', 0xffff, pad) + bytes(pad)
            out.fp.write(info.FileHeader())
            out.fp.write(data)
            out.filelist.append(info)
            out.NameToInfo[name] = info
            out.start_dir = out.fp.tell()
            out._didModify = True


def digest(path):
    with open(path, 'rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def restore(src, dst, meta):
    # Signing adjusts local header alignment. Reuse only public ZIP headers,
    # signature records and central directory. All file payloads come from src.
    with zipfile.ZipFile(src) as z, open(dst, 'wb') as out:
        for item in z.infolist():
            z.fp.seek(item.header_offset)
            header = z.fp.read(30)
            header += z.fp.read(sum(struct.unpack('<HH', header[26:])))
            if item.filename in meta['headers']:
                header = base64.b64decode(meta['headers'][item.filename])
            out.write(header)
            out.write(z.fp.read(item.compress_size))
        out.write(zlib.decompress(base64.b64decode(meta['tail'])))
    if digest(dst) != meta['signed']:
        raise ValueError('APK SHA-256 mismatch')
    print('Verified SHA-256', meta['signed'])


if __name__ == '__main__':
    if sys.argv[1:] and sys.argv[-1] == '--unsigned':
        unsigned(sys.argv[1], sys.argv[2])
    else:
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            intermediate = Path(tmp) / 'base.apk'
            unsigned(sys.argv[1], intermediate)
            restore(intermediate, sys.argv[2], json.loads((ROOT / 'tianji-preview.json').read_text()))
