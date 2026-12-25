import { parse } from 'parse5';

// The parser creates an inert HTML tree, so source imports cannot execute
// scripts or load external resources. Keep content and spacing consistent in
// browser and server comparisons instead of relying on layout-dependent DOM text.
const ignored = new Set(['head', 'title', 'script', 'style', 'nav', 'footer', 'header', 'noscript', 'template']);
const blocks = new Set(['address', 'article', 'aside', 'blockquote', 'br', 'caption', 'dd', 'details', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'li', 'main', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'th', 'thead', 'tfoot', 'tr', 'ul']);

export function htmlEvidence(html) {
  const document = parse(html);
  const root = document.childNodes.find(node => node.tagName === 'html');
  const head = root.childNodes.find(node => node.tagName === 'head');
  const body = root.childNodes.find(node => node.tagName === 'body');
  const titleText = node => node?.childNodes.map(child => child.value || '').join('').trim() || '';
  let title = titleText(head?.childNodes.find(node => node.tagName === 'title'));
  const chunks = [];
  // Iteration avoids recursive traversal of deeply nested external HTML.
  const stack = [...(body?.childNodes || [])].reverse();
  while (stack.length) {
    const node = stack.pop();
    if (node === null) { chunks.push(' '); continue; }
    if (node.nodeName === '#text') { chunks.push(node.value); continue; }
    if (node.tagName === 'title' && !title && node.namespaceURI === 'http://www.w3.org/1999/xhtml') title = titleText(node);
    if (ignored.has(node.tagName)) continue;
    if (blocks.has(node.tagName)) { chunks.push(' '); stack.push(null); }
    for (let i = (node.childNodes?.length || 0) - 1; i >= 0; i--) stack.push(node.childNodes[i]);
  }
  return { title, text: chunks.join('').replace(/\s+/g, ' ').trim() };
}
