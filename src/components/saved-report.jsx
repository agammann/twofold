import React from 'react';
import report from '../../docs/example-report.md?raw';

// Only the bundled example's block types are supported. Text stays escaped
// and no URL or HTML from the document is interpreted.
function reportBlocks() {
  const lines = report.split(/\r?\n/);
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      const Heading = 'h' + heading[1].length;
      blocks.push(<Heading key={i} id={heading[2] === 'Verdict' ? 'verdict' : undefined}>{heading[2]}</Heading>);
    } else if (line.startsWith('> ')) {
      const [start, end] = line.slice(2).split('README');
      blocks.push(<blockquote key={i}>{start}{end !== undefined && <>
        <a href="https://github.com/agammann/twofold#try-a-comparison" target="_blank" rel="noopener noreferrer">README</a>{end}
      </>}</blockquote>);
    } else if (line.startsWith('* ') || line.startsWith('1. ')) {
      const ordered = line.startsWith('1. ');
      const List = ordered ? 'ol' : 'ul';
      const marker = ordered ? /^\d+\. / : /^\* /;
      const items = [];
      while (i < lines.length && marker.test(lines[i])) {
        items.push(<li key={i}>{lines[i].replace(marker, '')}</li>);
        i++;
      }
      blocks.push(<List key={i - 1}>{items}</List>);
      i--;
    } else {
      blocks.push(<p key={i}>{line}</p>);
    }
  }
  return blocks;
}

export default function SavedReport() {
  return <main className="saved-report">
    <div>September 2026 verdict in the original answer order · <strong>Answer B is better supported</strong> · <a href="#verdict">Jump to verdict</a></div>
    {reportBlocks()}
    <a href="/">Back to Twofold</a>
  </main>;
}
