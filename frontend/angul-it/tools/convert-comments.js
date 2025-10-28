const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function walk(dir, cb) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      /** Exclude large or generated folders from traversal. */
      if (['node_modules', 'dist', '.git', '.vscode'].includes(e.name)) continue;
      walk(full, cb);
    } else {
      cb(full);
    }
  }
}
/**
 * Convert comments utility.
 *
 * This function converts consecutive single-line `//` comments and C-style
 * block comments that are not already TSDoc into standardized TSDoc-style
 * blocks.
 *
 * @param {string} text Source file content
 * @returns {string} Converted content
 */
function convertContent(text) {
  /**
   * Convert consecutive single-line // comments into a TSDoc block while
   * preserving leading indentation.
   */
  const singleLineRegex = /(^[ \t]*\/\/.*(?:\r?\n^[ \t]*\/\/.*)*)/gm;
  text = text.replace(singleLineRegex, (match) => {
    /**
     * If the match already contains triple-slash directives (///) treat it as
     * special and do not convert — these are often compiler or tooling hints.
     */
    const lines = match.split(/\r?\n/).filter(Boolean);
    if (lines.some((l) => l.trim().startsWith('///'))) return match;
    const indent = lines[0].match(/^[ \t]*/)[0] || '';
    const inner = lines
      .map((l) => l.replace(/^[ \t]*\/\//, '').replace(/^\s/, ''))
      .map((l) => `${indent} * ${l}`)
      .join('\n');
    return `${indent}/**\n${inner}\n${indent} */`;
  });

  /** Convert C-style block comments that are not already TSDoc */
  const cStyleRegex = /(^[ \t]*)\/\*([^*][\s\S]*?)\*\/(?!\*)/gm;
  text = text.replace(cStyleRegex, (m, indent, inner) => {
    /** Normalize inner lines before formatting into a TSDoc block. */
    const lines = inner.split(/\r?\n/).map((s) => s.replace(/^\s*/, ''));
    const innerFormatted = lines.map((l) => `${indent} * ${l}`).join('\n');
    return `${indent}/**\n${innerFormatted}\n${indent} */`;
  });

  return text;
}

let modified = 0;
walk(root, (file) => {
  /** Only process TypeScript source files under the frontend tree. */
  if (!file.endsWith('.ts')) return;
  const rel = path.relative(root, file);
  try {
    let txt = fs.readFileSync(file, 'utf8');
    const converted = convertContent(txt);
    if (converted !== txt) {
      fs.writeFileSync(file, converted, 'utf8');
      console.log('Converted:', rel);
      modified++;
    }
  } catch (e) {
    console.error('Error processing', rel, e.message);
  }
});
console.log('Done. Files modified:', modified);
