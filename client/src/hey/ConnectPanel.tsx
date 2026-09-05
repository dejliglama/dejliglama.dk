import { useState } from 'react';
import { KeyRound, TerminalSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DEFAULT_BRIDGE_URL, getBridgeUrl, saveBridge } from './bridge';

interface ConnectPanelProps {
  reason: string;
  onConnected: () => void;
}

/**
 * Shown until the browser can reach a bridge and present a token it accepts.
 */
export default function ConnectPanel({ reason, onConnected }: ConnectPanelProps) {
  const [url, setUrl] = useState(getBridgeUrl() || DEFAULT_BRIDGE_URL);
  const [token, setToken] = useState('');

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    saveBridge(url, token);
    onConnected();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl">
        <div className="flex items-center gap-3 mb-4">
          <TerminalSquare className="w-7 h-7 text-cyan" />
          <h1 className="text-3xl font-bold">
            <span className="text-foreground">HEY</span>{' '}
            <span className="text-cyan">Console</span>
          </h1>
        </div>

        <p className="text-muted-foreground mb-8">
          Your mail never leaves your machine. This page is only the interface. Reading and
          writing happen in a bridge you run yourself, next to the signed-in HEY CLI.
        </p>

        <div className="rounded-lg border border-border bg-card/50 backdrop-blur-sm p-6">
          <p className="text-sm text-destructive font-mono mb-6" data-testid="text-connect-reason">
            {reason}
          </p>

          <ol className="space-y-3 text-sm text-muted-foreground mb-6">
            <li className="flex gap-3">
              <span className="text-cyan font-mono">01</span>
              <span>
                Start the bridge with{' '}
                <code className="font-mono text-foreground">npm start</code> in{' '}
                <code className="font-mono text-foreground">hey-bridge</code>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-cyan font-mono">02</span>
              <span>Copy the pairing token it prints.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-cyan font-mono">03</span>
              <span>Paste it below. This browser remembers it.</span>
            </li>
          </ol>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-2" htmlFor="bridge-url">
                BRIDGE URL
              </label>
              <Input
                id="bridge-url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                className="font-mono"
                data-testid="input-bridge-url"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-2" htmlFor="bridge-token">
                PAIRING TOKEN
              </label>
              <Input
                id="bridge-token"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                type="password"
                autoComplete="off"
                placeholder="paste the token from your terminal"
                className="font-mono"
                data-testid="input-bridge-token"
              />
            </div>

            <Button type="submit" disabled={!token.trim()} className="w-full" data-testid="button-connect">
              <KeyRound className="w-4 h-4 mr-2" />
              Connect
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
