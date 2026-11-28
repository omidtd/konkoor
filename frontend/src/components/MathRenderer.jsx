import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import 'katex/contrib/mhchem';

export default function MathRenderer({ text, style, className }) {
  if (text === null || text === undefined) return null;
  const content = String(text);

  const renderedElements = useMemo(() => {
    // Regex matches $$...$$ for block math and $...$ for inline math
    const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
    const parts = content.split(regex);

    return parts.map((part, index) => {
      if (!part) return null;

      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(math, {
            displayMode: true,
            throwOnError: false,
          });
          return (
            <div
              key={index}
              className="math-block"
              dir="ltr"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch (e) {
          return (
            <span key={index} className="math-error" dir="ltr">
              {part}
            </span>
          );
        }
      }

      if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(math, {
            displayMode: false,
            throwOnError: false,
          });
          return (
            <span
              key={index}
              className="math-inline"
              dir="ltr"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch (e) {
          return (
            <span key={index} className="math-error" dir="ltr">
              {part}
            </span>
          );
        }
      }

      return (
        <span key={index}>
          {part}
        </span>
      );
    });
  }, [content]);

  return (
    <span className={className} style={style}>
      {renderedElements}
    </span>
  );
}
