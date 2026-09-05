import type { ThreadSummary } from './bridge';

interface ThreadListProps {
  threads: ThreadSummary[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (thread: ThreadSummary) => void;
}

function formatDate(value: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export default function ThreadList({ threads, selectedId, loading, onSelect }: ThreadListProps) {
  if (loading) {
    return (
      <div className="p-4 space-y-3" data-testid="threads-loading">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="animate-pulse space-y-2">
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <p className="p-6 text-sm text-muted-foreground font-mono" data-testid="text-threads-empty">
        Nothing here.
      </p>
    );
  }

  return (
    <ul data-testid="list-threads">
      {threads.map((thread) => {
        const selected = thread.id === selectedId;
        return (
          <li key={thread.id}>
            <button
              type="button"
              onClick={() => onSelect(thread)}
              className={`w-full text-left px-5 py-4 border-b border-border transition-colors hover:bg-accent/40 ${
                selected ? 'bg-accent/60 border-l-2 border-l-cyan' : 'border-l-2 border-l-transparent'
              }`}
              data-testid={`button-thread-${thread.id}`}
            >
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <span
                  className={`truncate text-sm ${
                    thread.unread ? 'font-semibold text-foreground' : 'text-foreground/90'
                  }`}
                >
                  {thread.from || 'Unknown sender'}
                </span>
                <time className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                  {formatDate(thread.date)}
                </time>
              </div>

              <p className="truncate text-sm text-foreground/80 mb-1">{thread.subject}</p>
              {thread.preview && (
                <p className="truncate text-xs text-muted-foreground">{thread.preview}</p>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
