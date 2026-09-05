import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Inbox, RefreshCw, Search, Unplug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ConnectPanel from './ConnectPanel';
import ReplyComposer from './ReplyComposer';
import ThreadList from './ThreadList';
import ThreadReader from './ThreadReader';
import {
  BRIDGE_OFFLINE,
  BRIDGE_UNPAIRED,
  BridgeError,
  type BridgeStatus,
  type Box,
  type ThreadSummary,
  bridge,
  forgetBridge,
  getBridgeToken,
} from './bridge';

type Connection = 'checking' | 'connected' | 'disconnected';

export default function HeyConsole() {
  const [connection, setConnection] = useState<Connection>('checking');
  const [connectReason, setConnectReason] = useState('');
  const [status, setStatus] = useState<BridgeStatus | null>(null);

  const [boxes, setBoxes] = useState<Box[]>([]);
  const [activeBox, setActiveBox] = useState('imbox');
  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [threadsLoading, setThreadsLoading] = useState(false);

  const [selected, setSelected] = useState<ThreadSummary | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [threadLoading, setThreadLoading] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [listError, setListError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    if (!getBridgeToken()) {
      setConnectReason('Not paired with a bridge yet.');
      setConnection('disconnected');
      return;
    }

    setConnection('checking');
    try {
      setStatus(await bridge.status());
      setConnection('connected');
    } catch (caught) {
      const error = caught as BridgeError;
      setConnectReason(
        error.status === BRIDGE_UNPAIRED
          ? 'The bridge rejected that token. Copy the current one from your terminal.'
          : error.status === BRIDGE_OFFLINE
            ? 'No bridge is listening. Start it with `npm start` in hey-bridge.'
            : error.message,
      );
      setConnection('disconnected');
    }
  }, []);

  useEffect(() => {
    void connect();
  }, [connect]);

  const loadThreads = useCallback(async (box: string) => {
    setThreadsLoading(true);
    setListError(null);
    try {
      const result = await bridge.threads(box);
      setThreads(result.threads);
    } catch (caught) {
      setThreads([]);
      setListError((caught as Error).message);
    } finally {
      setThreadsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (connection !== 'connected') return;

    bridge
      .boxes()
      .then((result) => setBoxes(result.boxes))
      .catch(() => setBoxes([]));

    void loadThreads(activeBox);
  }, [connection, activeBox, loadThreads]);

  async function openThread(thread: ThreadSummary) {
    setSelected(thread);
    setMarkdown('');
    setThreadError(null);
    setThreadLoading(true);

    try {
      const result = await bridge.thread(thread.topicId || thread.id);
      setMarkdown(result.markdown);
    } catch (caught) {
      setThreadError((caught as Error).message);
    } finally {
      setThreadLoading(false);
    }
  }

  async function runSearch(event: React.FormEvent) {
    event.preventDefault();
    if (!query.trim()) {
      void loadThreads(activeBox);
      return;
    }

    setThreadsLoading(true);
    setListError(null);
    try {
      const result = await bridge.search(query.trim());
      setThreads(result.threads);
    } catch (caught) {
      setThreads([]);
      setListError((caught as Error).message);
    } finally {
      setThreadsLoading(false);
    }
  }

  function disconnect() {
    forgetBridge();
    setConnectReason('Disconnected from the bridge.');
    setConnection('disconnected');
    setSelected(null);
    setThreads([]);
  }

  if (connection === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-mono text-sm text-muted-foreground">Looking for the bridge...</p>
      </div>
    );
  }

  if (connection === 'disconnected') {
    return <ConnectPanel reason={connectReason} onConnected={() => void connect()} />;
  }

  const boxNames = boxes.length > 0 ? boxes : [{ id: 'imbox', name: 'Imbox' }];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="flex flex-wrap items-center gap-4 px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan" aria-hidden="true" />
          <span className="font-mono text-sm">
            <span className="text-foreground">hey</span>
            <span className="text-muted-foreground">.dejliglama.dk</span>
          </span>
        </div>

        <form onSubmit={runSearch} className="flex-1 min-w-[200px] max-w-md flex gap-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mail"
            className="h-9"
            data-testid="input-search"
          />
          <Button type="submit" size="sm" variant="outline" data-testid="button-search">
            <Search className="w-4 h-4" />
          </Button>
        </form>

        <div className="flex items-center gap-3 ml-auto">
          <span className="hidden md:inline text-xs font-mono text-muted-foreground">
            {status?.model}
            {status?.sendingEnabled ? ' · sending on' : ' · drafts only'}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void loadThreads(activeBox)}
            data-testid="button-refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={disconnect} data-testid="button-disconnect">
            <Unplug className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="flex-1 grid lg:grid-cols-[180px_340px_1fr] min-h-0">
        <nav className="hidden lg:block border-r border-border p-4" data-testid="nav-boxes">
          {boxNames.map((box) => {
            const active = box.id === activeBox || box.name.toLowerCase() === activeBox;
            return (
              <button
                key={box.id}
                type="button"
                onClick={() => {
                  setActiveBox(box.id);
                  setSelected(null);
                  setQuery('');
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors ${
                  active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/50'
                }`}
                data-testid={`button-box-${box.id}`}
              >
                <Inbox className="w-4 h-4" />
                {box.name}
              </button>
            );
          })}
        </nav>

        <section
          className={`border-r border-border overflow-y-auto ${selected ? 'hidden lg:block' : ''}`}
        >
          {listError ? (
            <p className="p-6 text-sm text-destructive font-mono" data-testid="text-list-error">
              {listError}
            </p>
          ) : (
            <ThreadList
              threads={threads}
              selectedId={selected?.id ?? null}
              loading={threadsLoading}
              onSelect={openThread}
            />
          )}
        </section>

        <section className={`flex flex-col min-h-0 ${selected ? '' : 'hidden lg:flex'}`}>
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="lg:hidden flex items-center gap-2 px-6 py-3 text-sm text-muted-foreground border-b border-border"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}

          <div className="flex-1 overflow-y-auto">
            <ThreadReader
              thread={selected}
              markdown={markdown}
              loading={threadLoading}
              error={threadError}
            />
          </div>

          {selected && (
            <ReplyComposer
              key={selected.id}
              threadId={selected.topicId || selected.id}
              sendingEnabled={status?.sendingEnabled ?? false}
            />
          )}
        </section>
      </div>
    </div>
  );
}
