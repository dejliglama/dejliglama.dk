import { ExternalLink, Loader2 } from 'lucide-react';
import type { ThreadSummary } from './bridge';

interface ThreadReaderProps {
  thread: ThreadSummary | null;
  markdown: string;
  loading: boolean;
  error: string | null;
}

/**
 * The CLI hands us a thread as Markdown. This renders the parts that actually
 * show up in mail - headings, quotes, rules, links - and leaves everything else
 * as readable text rather than pulling in a parser.
 */
function renderLine(line: string, key: number) {
  if (/^\s*---+\s*$/.test(line)) {
    return <hr key={key} className="my-6 border-border" />;
  }

  const heading = line.match(/^(#{1,4})\s+(.*)$/);
  if (heading) {
    const sizes = ['text-2xl', 'text-xl', 'text-lg', 'text-base'];
    return (
      <p key={key} className={`${sizes[heading[1].length - 1]} font-semibold mt-6 mb-2`}>
        {heading[2]}
      </p>
    );
  }

  if (line.startsWith('>')) {
    return (
      <p key={key} className="border-l-2 border-purple/40 pl-4 my-1 text-muted-foreground">
        {line.replace(/^>\s?/, '') || ' '}
      </p>
    );
  }

  if (!line.trim()) return <div key={key} className="h-3" />;

  return (
    <p key={key} className="my-1 text-foreground/90 leading-relaxed">
      {line}
    </p>
  );
}

export default function ThreadReader({ thread, markdown, loading, error }: ThreadReaderProps) {
  if (!thread) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <p className="text-sm text-muted-foreground font-mono" data-testid="text-no-thread">
          Pick a thread to read it.
        </p>
      </div>
    );
  }

  return (
    <article className="p-8" data-testid="article-thread">
      <header className="mb-6 pb-6 border-b border-border">
        <h2 className="text-2xl font-semibold mb-2">{thread.subject}</h2>
        <p className="text-sm font-mono text-muted-foreground">
          {thread.from}
          {thread.date ? ` · ${thread.date}` : ''}
        </p>
      </header>

      {loading && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
          <Loader2 className="w-4 h-4 animate-spin" />
          Reading thread...
        </p>
      )}

      {error && (
        <p className="text-sm text-destructive font-mono" data-testid="text-thread-error">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="max-w-3xl text-sm">
          {markdown.split('\n').map((line, index) => renderLine(line, index))}
        </div>
      )}

      <a
        href="https://app.hey.com"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 mt-8 text-sm text-cyan hover:text-purple transition-colors"
        data-testid="link-open-in-hey"
      >
        Open in HEY
        <ExternalLink className="w-4 h-4" />
      </a>
    </article>
  );
}
