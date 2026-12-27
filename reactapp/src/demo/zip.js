// A small ZIP writer (files stored without compression).
const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

export function makeZip(files) {
  const parts = [];
  const directory = [];
  const used = new Set();
  let offset = 0;
  files.forEach(({ name, bytes }) => {
    let safe = name.replace(/[\\/:*?"<>|]/g, '_').replace(/^\.+/, '_') || 'file';
    for (let i = 2; used.has(safe.toLowerCase()); i++) safe = safe.replace(/( \(\d+\))?(\.[^.]*)?$/, (_, __, ext) => ` (${i})${ext || ''}`);
    used.add(safe.toLowerCase());
    const data = new Uint8Array(bytes);
    const label = new TextEncoder().encode(safe);
    const head = (signature, extra) => {
      const v = new DataView(new ArrayBuffer(extra ? 46 : 30));
      let at = 0;
      const u16 = (n) => { v.setUint16(at, n, true); at += 2; };
      const u32 = (n) => { v.setUint32(at, n, true); at += 4; };
      u32(signature);
      if (extra) u16(20);
      u16(20); u16(0x0800); u16(0); u16(0); u16(0x21);
      u32(crc32(data)); u32(data.length); u32(data.length); u16(label.length); u16(0);
      if (extra) { u16(0); u16(0); u16(0); u32(0); u32(offset); }
      return v.buffer;
    };
    parts.push(head(0x04034b50, false), label, data);
    directory.push(head(0x02014b50, true), label);
    offset += 30 + label.length + data.length;
  });
  const size = directory.reduce((n, p) => n + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end.buffer], { type: 'application/zip' });
}
