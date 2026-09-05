import { useRef, useState } from 'react';
import { Check, Loader2, Send, Sparkles, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { bridge, streamDraft } from './bridge';

const TONES = ['Warm', 'Neutral', 'Direct', 'Formal', 'Decline politely'];

interface ReplyComposerProps {
  threadId: string;
  sendingEnabled: boolean;
}

export default function ReplyComposer({ threadId, sendingEnabled }: ReplyComposerProps) {
  const [instruction, setInstruction] = useState('');
  const [tone, setTone] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function handleDraft() {
    setDrafting(true);
    setError(null);
    setStatus(null);
    setBody('');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const draft = await streamDraft(
        { threadId, instruction, tone: tone ?? undefined },
        (chunk) => setBody((current) => current + chunk),
        controller.signal,
      );
      // The final message is authoritative; streamed chunks can end mid-token.
      if (draft) setBody(draft);
    } catch (caught) {
      if ((caught as Error).name !== 'AbortError') setError((caught as Error).message);
    } finally {
      setDrafting(false);
      abortRef.current = null;
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  async function handleWrite(send: boolean) {
    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      const result = await bridge.reply(threadId, body, send);
      setStatus(
        result.delivered
          ? 'Sent.'
          : 'Saved as a draft in HEY. Open HEY to review and send it.',
      );
      if (result.delivered) setBody('');
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const busy = drafting || saving;

  return (
    <section className="border-t border-border bg-card/40 backdrop-blur-sm p-6" data-testid="section-composer">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-purple" />
        <h3 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
          Draft a reply
        </h3>
      </div>

      <Input
        value={instruction}
        onChange={(event) => setInstruction(event.target.value)}
        placeholder="What do you want to say? Leave empty and it will propose something."
        className="mb-3"
        disabled={busy}
        data-testid="input-instruction"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {TONES.map((option) => {
          const active = tone === option;
          return (
            <button
              key={option}
              type="button"
              disabled={busy}
              onClick={() => setTone(active ? null : option)}
              className={`px-3 py-1 rounded-full text-xs font-mono border transition-colors disabled:opacity-50 ${
                active
                  ? 'border-purple text-purple bg-purple/10'
                  : 'border-border text-muted-foreground hover:border-purple/50'
              }`}
              data-testid={`button-tone-${option.split(' ')[0].toLowerCase()}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 mb-4">
        <Button onClick={handleDraft} disabled={busy} data-testid="button-draft">
          {drafting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          {body ? 'Redraft' : 'Draft'}
        </Button>

        {drafting && (
          <Button variant="outline" onClick={handleStop} data-testid="button-stop">
            <Square className="w-4 h-4 mr-2" />
            Stop
          </Button>
        )}
      </div>

      <Textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="The draft appears here. Edit it before it goes anywhere."
        rows={8}
        className="font-mono text-sm mb-4"
        data-testid="textarea-body"
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={() => handleWrite(false)}
          disabled={busy || !body.trim()}
          data-testid="button-save-draft"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
          Save to HEY as draft
        </Button>

        <Button
          onClick={() => handleWrite(true)}
          disabled={busy || !body.trim() || !sendingEnabled}
          title={sendingEnabled ? undefined : 'Restart the bridge with HEY_BRIDGE_ALLOW_SEND=1 to send'}
          data-testid="button-send"
        >
          <Send className="w-4 h-4 mr-2" />
          Send
        </Button>

        {!sendingEnabled && (
          <span className="text-xs font-mono text-muted-foreground">
            Sending is off. Everything becomes a draft.
          </span>
        )}
      </div>

      {status && (
        <p className="mt-4 text-sm text-cyan font-mono" data-testid="text-composer-status">
          {status}
        </p>
      )}
      {error && (
        <p className="mt-4 text-sm text-destructive font-mono" data-testid="text-composer-error">
          {error}
        </p>
      )}
    </section>
  );
}
