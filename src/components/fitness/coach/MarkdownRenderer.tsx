'use client';

import { useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { splitMarkdownTables } from '@/lib/fitness/coach/markdownTables';

type MarkdownRendererProps = {
  content: string;
  className?: string;
};

const headingClass = 'mt-3 mb-1 text-sm font-bold first:mt-0';

const COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-accent underline underline-offset-2"
    >
      {children}
    </a>
  ),
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children, start }) => (
    <ol start={start} className="my-2 list-decimal space-y-1 pl-5">
      {children}
    </ol>
  ),
  h1: ({ children }) => <h3 className={headingClass}>{children}</h3>,
  h2: ({ children }) => <h3 className={headingClass}>{children}</h3>,
  h3: ({ children }) => <h3 className={headingClass}>{children}</h3>,
  h4: ({ children }) => <h4 className={headingClass}>{children}</h4>,
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg bg-muted p-2 text-xs">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-muted px-1 py-0.5 text-xs">{children}</code>
  ),
};

const INLINE_COMPONENTS: Components = {
  ...COMPONENTS,
  p: ({ children }) => <>{children}</>,
};

export default function MarkdownRenderer({
  content,
  className = '',
}: MarkdownRendererProps) {
  const parts = useMemo(() => splitMarkdownTables(content), [content]);
  if (!content.trim()) return null;

  return (
    <div
      className={`max-w-none text-sm leading-relaxed text-foreground [overflow-wrap:anywhere] ${className}`}
    >
      {parts.map((part, index) =>
        part.type === 'text' ? (
          <ReactMarkdown key={index} components={COMPONENTS}>
            {part.content}
          </ReactMarkdown>
        ) : (
          <div
            key={index}
            className="my-2 overflow-x-auto rounded-lg border border-border [overflow-wrap:normal]"
          >
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50">
                <tr>
                  {part.headers.map((cell, cellIndex) => (
                    <th key={cellIndex} className="px-2 py-1.5 font-semibold">
                      <ReactMarkdown components={INLINE_COMPONENTS}>
                        {cell}
                      </ReactMarkdown>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {part.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-border">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-2 py-1.5 align-top">
                        <ReactMarkdown components={INLINE_COMPONENTS}>
                          {cell}
                        </ReactMarkdown>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      )}
    </div>
  );
}
