import test from 'node:test';
import assert from 'node:assert/strict';
import { htmlEvidence } from '../shared/html-evidence.mjs';
import { sourceText } from '../server/source.mjs';

const url = 'https://example.org/evidence';
function extract(html) {
  return sourceText({ url, html, contentType: 'text/html' });
}

test('source extraction preserves text boundaries, inline numbers, entities and document title', () => {
  const html = '<!doctype html><html><head><title>Evidence &amp; results</title></head><body><p>1<b>2</b></p><p>3<br>4</p><table><tr><th>10</th><td>25</td></tr></table><p>5 &lt; 6 and A&amp;B &#x41; &#65; &nbsp; literal &amp;amp;</p></body></html>';
  const expected = { title: 'Evidence & results', text: '12 3 4 10 25 5 < 6 and A&B A A literal &amp;' };
  assert.deepEqual(htmlEvidence(html), expected);
  assert.deepEqual(extract(html), { url, ...expected });
});

test('source extraction retains all fragments, including loose text and malformed HTML', () => {
  for (const [html, text] of [
    ['<!doctype html><title>Fragment title</title>Loose text<p>Paragraph</p>tail', 'Loose text Paragraph tail'],
    ['<p>First<p>Second<table><tr><td>Seven<td>Eight</table>tail', 'First Second Seven Eight tail'],
    ['<!-- omitted --><div>Alpha<span>beta</span></div>tail', 'Alphabeta tail'],
    ['<main><h1>Summary</h1><ul><li>Alpha</li><li>Beta</li></ul><dl><dt>Amount</dt><dd>25</dd></dl><blockquote>Quote</blockquote><section>Close</section></main>', 'Summary Alpha Beta Amount 25 Quote Close'],
  ]) assert.equal(extract(html).text, text);
  assert.equal(extract('<p>Evidence</p>').title, 'example.org');
  assert.equal(extract('<body><title>Body title</title><p>Evidence</p></body>').title, 'Body title');
});

test('source extraction is inert and excludes scripts, navigation, and other non-evidence markup', () => {
  const html = '<header>Hidden</header><main>Start<script>throw Error(1)</script><style>omit CSS</style><nav>omit nav</nav><noscript>omit fallback</noscript><template>omit template</template><footer>omit footer</footer><img src="https://invalid.example/resource" onerror="throw Error(2)"><p>End</p></main>';
  assert.equal(extract(html).text, 'Start End');
  assert.throws(() => extract('<script>only hidden</script><template>hidden too</template>'), /no readable text/);
});

test('source extraction retains length limits and deeply nested inline text without recursive traversal', () => {
  assert.equal(extract('<span>'.repeat(2000)+'evidence'+'</span>'.repeat(2000)).text, 'evidence');
  assert.equal(extract('<p>'+'a'.repeat(12000)+'</p>').text.length,12000);
  assert.throws(() => extract('<p>'+'a'.repeat(12001)+'</p>'), /too long/);
});
