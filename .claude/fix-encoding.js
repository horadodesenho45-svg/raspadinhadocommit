// Corrige mojibake "UTF-8 lido como Windows-1252 e salvo de novo como UTF-8".
// Abordagem geral (estilo ftfy): percorre o texto procurando um caractere que,
// convertido de volta para o byte CP1252 de origem, seja um byte LIDER de UTF-8
// (0xC2-0xF4) seguido pelo numero certo de bytes de CONTINUACAO (0x80-0xBF).
// Esse trecho e re-decodificado como UTF-8; se der um caractere valido, troca.
// Acentos genuinos (a, c, ~a ...) NAO sao tocados porque o caractere seguinte
// quase nunca e um byte de continuacao -> a sequencia nao casa.
// Pega tambem emojis (4 bytes), setas, cedilha combinante, etc.
// Uso:
//   node .claude/fix-encoding.js          (dry-run: so relata)
//   node .claude/fix-encoding.js --write  (aplica e grava)
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const WRITE = process.argv.includes("--write");
const EXT = /\.(html|js|json)$/i;
const SKIP_DIRS = new Set(["node_modules", ".git", ".claude"]);

// CP1252 caractere -> byte (inverso). 0x00-0x7F e 0xA0-0xFF sao identidade;
// a faixa 0x80-0x9F usa os simbolos especiais da CP1252.
const C1 = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
  0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
  0x017E: 0x9E, 0x0178: 0x9F,
};
function toByte(cp) {
  if (cp <= 0x7F) return cp;
  if (cp >= 0xA0 && cp <= 0xFF) return cp;
  if (C1[cp] !== undefined) return C1[cp];
  return null;
}
function isLead(cp) { const b = toByte(cp); return b !== null && b >= 0xC2 && b <= 0xF4; }
function isCont(cp) { const b = toByte(cp); return b !== null && b >= 0x80 && b <= 0xBF; }

function fixText(t) {
  let out = "", i = 0, changes = 0;
  while (i < t.length) {
    const cp = t.codePointAt(i);
    const clen = String.fromCodePoint(cp).length;
    if (isLead(cp)) {
      const b0 = toByte(cp);
      const need = b0 >= 0xF0 ? 3 : b0 >= 0xE0 ? 2 : 1;
      const bytes = [b0];
      let j = i + clen, ok = true;
      for (let k = 0; k < need; k++) {
        if (j >= t.length) { ok = false; break; }
        const c2 = t.codePointAt(j);
        if (!isCont(c2)) { ok = false; break; }
        bytes.push(toByte(c2));
        j += String.fromCodePoint(c2).length;
      }
      if (ok) {
        const dec = Buffer.from(bytes).toString("utf8");
        if (dec.length > 0 && !dec.includes("�")) {
          out += dec; changes++; i = j; continue;
        }
      }
    }
    out += String.fromCodePoint(cp);
    i += clen;
  }
  return { text: out, count: changes };
}

function walk(dir) {
  let r = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) r = r.concat(walk(p));
    else if (EXT.test(e.name)) r.push(p);
  }
  return r;
}

const files = walk(ROOT);
let totalChanges = 0;
files.forEach(function (p) {
  const orig = fs.readFileSync(p, "utf8");
  const r = fixText(orig);
  if (r.count > 0) {
    totalChanges += r.count;
    console.log(path.relative(ROOT, p).padEnd(40), "trocas:", String(r.count).padStart(6));
    if (WRITE) fs.writeFileSync(p, r.text, "utf8");
  }
});
console.log("------");
console.log(WRITE ? "GRAVADO." : "DRY-RUN (nada gravado). Total de trocas:", totalChanges);
