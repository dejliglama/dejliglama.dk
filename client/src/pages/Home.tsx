import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { LamaEngine, RIDE_TOP, WAVE_HEIGHT } from "@/lama/engine";
import "@/lama/lama.css";

type Turn = { role: "user" | "assistant"; content: string };
type Mode = "chat" | "offer" | "name" | "email" | "message" | "confirm" | "sending";

const LANG: "da" | "en" =
  typeof navigator !== "undefined" && !/^da|^nb|^no|^sv/i.test(navigator.language || "da") ? "en" : "da";

const T = {
  da: {
    greet: "Hej. Jeg er DejligLama, og jeg kender Kåre ret godt. Spørg mig om hans arbejde, PS I Love You eller hans bud på fremtiden.",
    chips: ["Hvem er Kåre?", "Fortæl om PS I Love You", "Hvordan ser fremtiden ud?", "Hvordan kontakter jeg Kåre?"],
    placeholder: {
      chat: "Spørg mig om Kåre…",
      offer: "Ja eller nej…",
      name: "Dit navn…",
      email: "Din e-mail…",
      message: "Din besked, eller tryk Enter for at springe over…",
      confirm: "Ja eller nej…",
      sending: "Sender…",
    },
    ask: "Spørg DejligLama",
    send: "Send",
    voiceOn: "Lyd: til",
    voiceOff: "Lyd: fra",
    offer:
      "Vil du gerne i kontakt med Kåre? Så kan du give mig dit navn og din e-mail, og en besked hvis du vil. Kåre får kun det, ikke vores samtale. Ja eller nej?",
    askName: "Dejligt. Hvad hedder du?",
    askEmail: (n: string) => `Tak, ${n}. Hvilken e-mail kan Kåre skrive til dig på?`,
    badEmail: "Den e-mail ser ikke helt rigtig ud. Prøv igen, eller skriv 'fortryd'.",
    askMessage: "Vil du sende en kort besked med? Skriv den her, eller tryk Enter for at springe over.",
    noMessage: "(ingen besked)",
    confirm: (n: string, e: string, m: boolean) =>
      `Så sender jeg Kåre dit navn (${n}), din e-mail (${e})${m ? " og din besked" : ""}. Kun det, ikke vores samtale. Skal jeg sende? Ja eller nej?`,
    sent: "Sendt. Kåre har fået dit navn og din e-mail og vender tilbage. Spørg endelig videre imens.",
    already: "Du har allerede sendt Kåre en besked i dag. Han vender tilbage.",
    sendFailed: "Det gik ikke at sende lige nu. Skriv i stedet direkte til core@dejliglama.dk.",
    declined: "Helt i orden. Spørg bare videre.",
    cancelled: "Så sender jeg ikke noget. Spørg bare videre.",
    errBusy: "Puha, jeg har snakket meget. Prøv igen om lidt, eller skriv til Kåre på core@dejliglama.dk.",
    errOff: "Jeg er ikke helt vågen endnu. Skriv til Kåre på core@dejliglama.dk i mellemtiden.",
    errNet: "Forbindelsen drillede. Prøv igen.",
    yes: /^(ja|jo|jep|jeps|yes|yep|ok|okay|gerne|ja tak|meget gerne|sure|j|y)\b/i,
    no: /^(nej|nope|no|nej tak|ellers tak|ikke nu|n)\b/i,
    cancel: /^(fortryd|annuller|stop|cancel)$/i,
    skip: /^(nej|nope|no|spring over|skip|-|ingen)$/i,
    contactIntent: /kontakt|i forbindelse|skrive til|e-?mail|mail|hyre|samarbejd|contact|get in touch|hire/i,
    footer: "Kåre Mulvad Steffensen",
  },
  en: {
    greet: "Hi. I'm DejligLama, and I know Kåre quite well. Ask me about his work, PS I Love You or his take on the future.",
    chips: ["Who is Kåre?", "Tell me about PS I Love You", "What does the future look like?", "How do I reach Kåre?"],
    placeholder: {
      chat: "Ask me about Kåre…",
      offer: "Yes or no…",
      name: "Your name…",
      email: "Your e-mail…",
      message: "Your message, or press Enter to skip…",
      confirm: "Yes or no…",
      sending: "Sending…",
    },
    ask: "Ask DejligLama",
    send: "Send",
    voiceOn: "Sound: on",
    voiceOff: "Sound: off",
    offer:
      "Would you like to get in touch with Kåre? Give me your name and e-mail, and a message if you like. Kåre only gets that, not our conversation. Yes or no?",
    askName: "Lovely. What's your name?",
    askEmail: (n: string) => `Thanks, ${n}. Which e-mail can Kåre reach you at?`,
    badEmail: "That e-mail doesn't look quite right. Try again, or type 'cancel'.",
    askMessage: "Want to add a short message? Type it here, or press Enter to skip.",
    noMessage: "(no message)",
    confirm: (n: string, e: string, m: boolean) =>
      `I'll send Kåre your name (${n}), your e-mail (${e})${m ? " and your message" : ""}. Only that, not our conversation. Shall I send it? Yes or no?`,
    sent: "Sent. Kåre has your name and e-mail and will get back to you. Feel free to keep asking.",
    already: "You've already sent Kåre a message today. He'll get back to you.",
    sendFailed: "Sending didn't work right now. Please write to core@dejliglama.dk instead.",
    declined: "No problem. Ask away.",
    cancelled: "Then I won't send anything. Ask away.",
    errBusy: "Phew, I've talked a lot. Try again in a bit, or write to Kåre at core@dejliglama.dk.",
    errOff: "I'm not quite awake yet. Write to Kåre at core@dejliglama.dk meanwhile.",
    errNet: "The connection hiccuped. Try again.",
    yes: /^(yes|yep|yeah|ok|okay|sure|please|ja|y)\b/i,
    no: /^(no|nope|no thanks|not now|nej|n)\b/i,
    cancel: /^(cancel|stop|fortryd|annuller)$/i,
    skip: /^(no|nope|skip|-|none|nej)$/i,
    contactIntent: /contact|get in touch|reach|e-?mail|hire|work with|kontakt/i,
    footer: "Kåre Mulvad Steffensen",
  },
}[LANG];

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
const OFFER_AFTER = 3;

export default function Home() {
  const eyeRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const rideRef = useRef<HTMLDivElement>(null);
  const pastRef = useRef<HTMLDivElement>(null);
  const pastInnerRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const honeyRef = useRef<HTMLInputElement>(null);
  const engine = useRef<LamaEngine | null>(null);

  const [q, setQ] = useState("");
  const [started, setStarted] = useState(false); // hides the suggestion chips once talking
  const [voice, setVoice] = useState(false);
  const [mode, setModeState] = useState<Mode>("chat");
  const modeRef = useRef<Mode>("chat");
  const setMode = (m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  };

  const history = useRef<Turn[]>([]);
  const answers = useRef(0);
  const offered = useRef(false);
  const sent = useRef(false);
  const contact = useRef({ name: "", email: "", message: "" });
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const e = new LamaEngine({
      eye: eyeRef.current!,
      wave: waveRef.current!,
      ride: rideRef.current!,
      past: pastRef.current!,
      pastInner: pastInnerRef.current!,
      live: liveRef.current!,
    });
    engine.current = e;
    e.say(T.greet, "happy", { think: 400 });
    const move = (ev: PointerEvent) => e.pointer(ev.clientX, ev.clientY);
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      abort.current?.abort();
      e.destroy();
    };
  }, []);

  useEffect(() => {
    if (engine.current) engine.current.typing = q.trim().length > 0 && modeRef.current === "chat";
  }, [q]);

  /** A scripted line; its mode takes effect when the line starts showing. */
  const say = (text: string, next: Mode, mood: "happy" | "neutral" | "curious" | "focus" = "neutral") => {
    engine.current?.say(text, mood, { onStart: () => setMode(next) });
  };

  const maybeOffer = (wanted: boolean) => {
    if (offered.current || sent.current) return;
    if (!wanted && answers.current < OFFER_AFTER) return;
    offered.current = true;
    say(T.offer, "offer", "happy");
  };

  async function askClaude(text: string) {
    const e = engine.current!;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    const wantsContact = T.contactIntent.test(text);

    e.ask(text);
    history.current.push({ role: "user", content: text });
    let acc = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.current.slice(-16) }),
        signal: ctrl.signal,
        credentials: "same-origin",
      });
      if (!res.ok || !res.body) {
        history.current.pop();
        e.feed(res.status === 429 ? T.errBusy : res.status === 503 ? T.errOff : T.errNet);
        e.end();
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        acc += chunk;
        e.feed(chunk);
      }
      acc += dec.decode();
    } catch (err) {
      if (ctrl.signal.aborted) return;
      if (!acc) {
        history.current.pop();
        e.feed(T.errNet);
        e.end();
        return;
      }
    }
    if (ctrl.signal.aborted) return;
    history.current.push({ role: "assistant", content: acc.trim() || "…" });
    answers.current += 1;
    // If the bot itself invited the visitor to leave their details, start the
    // contact flow, so a name typed next goes to Resend and not to Claude.
    const botOffered = /navn og (din )?e-?mail|name and (your )?e-?mail/i.test(acc);
    e.end(() => maybeOffer(wantsContact || botOffered));
  }

  async function sendContact() {
    const e = engine.current!;
    setMode("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...contact.current, website: honeyRef.current?.value || "" }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        sent.current = true;
        say(T.sent, "chat", "happy");
      } else if (res.status === 409) {
        sent.current = true;
        say(T.already, "chat", "neutral");
      } else if (res.status === 400 && body.error === "email") {
        say(T.badEmail, "email", "curious");
      } else {
        say(T.sendFailed, "chat", "neutral");
      }
    } catch {
      say(T.sendFailed, "chat", "neutral");
    }
    contact.current = sent.current ? { name: "", email: "", message: "" } : contact.current;
    void e;
  }

  function submit(raw: string) {
    const text = raw.trim();
    const e = engine.current;
    if (!e) return;
    const m = modeRef.current;
    if (m === "sending") return;
    if (!text && m !== "message") return;
    setQ("");
    setStarted(true);

    if (m === "chat") return void askClaude(text);

    if (m === "offer") {
      if (T.yes.test(text)) {
        e.userLine(text);
        say(T.askName, "name", "happy");
      } else if (T.no.test(text)) {
        e.userLine(text);
        setMode("chat");
        say(T.declined, "chat", "neutral");
      } else {
        // Not an answer to the offer: treat it as a question.
        setMode("chat");
        void askClaude(text);
      }
      return;
    }

    if (T.cancel.test(text)) {
      e.userLine(text);
      setMode("chat");
      say(T.cancelled, "chat", "neutral");
      return;
    }

    if (m === "name") {
      e.userLine(text);
      contact.current.name = text.slice(0, 100);
      say(T.askEmail(contact.current.name), "email", "happy");
    } else if (m === "email") {
      e.userLine(text);
      if (!EMAIL_RE.test(text)) return say(T.badEmail, "email", "curious");
      contact.current.email = text.slice(0, 200);
      say(T.askMessage, "message", "neutral");
    } else if (m === "message") {
      const skip = !text || T.skip.test(text);
      e.userLine(skip ? T.noMessage : text);
      contact.current.message = skip ? "" : text.slice(0, 2000);
      say(T.confirm(contact.current.name, contact.current.email, !skip), "confirm", "curious");
    } else if (m === "confirm") {
      e.userLine(text);
      if (T.yes.test(text)) void sendContact();
      else {
        setMode("chat");
        say(T.cancelled, "chat", "neutral");
      }
    }
  }

  const onKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      submit(q);
    }
  };

  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    engine.current?.setVoice(v);
  };

  const inputType = mode === "email" ? "email" : "text";
  const autoComplete = mode === "name" ? "name" : mode === "email" ? "email" : "off";

  return (
    <main className="lama" lang={LANG}>
      <h1 className="lama-sr">DejligLama, Kåre Mulvad Steffensen</h1>
      <p className="lama-sr">
        {LANG === "da"
          ? "Kåre Mulvad Steffensen arbejder med digital strategi og produktudvikling og har bygget på nettet siden 1999: dba.dk, WordPress core GDPR, DejligLama, Kulturværftet og PS I Love You. Stil et spørgsmål til DejligLama herunder."
          : "Kåre Mulvad Steffensen works with digital strategy and product development and has built for the web since 1999: dba.dk, WordPress core GDPR, DejligLama, Kulturværftet and PS I Love You. Ask DejligLama a question below."}
      </p>

      <div ref={eyeRef} className="lama-eyes" aria-hidden="true" />

      <div className="lama-ask">
        <span aria-hidden="true" className="lama-prompt">
          &gt;
        </span>
        <input
          ref={inputRef}
          aria-label={T.ask}
          value={q}
          type={inputType}
          inputMode={mode === "email" ? "email" : "text"}
          autoComplete={autoComplete}
          name={mode === "name" ? "name" : mode === "email" ? "email" : "q"}
          enterKeyHint="send"
          disabled={mode === "sending"}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => engine.current && (engine.current.focus = true)}
          onBlur={() => engine.current && (engine.current.focus = false)}
          onKeyDown={onKey}
          placeholder={T.placeholder[mode]}
          maxLength={mode === "message" ? 2000 : 600}
        />
        <button
          type="button"
          className="lama-send"
          onClick={() => submit(q)}
          disabled={mode === "sending"}
          aria-label={T.send}
          title={T.send}
        >
          <span aria-hidden="true">→</span>
        </button>
        <input
          ref={honeyRef}
          className="lama-hp"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          name="website"
          defaultValue=""
        />
      </div>

      <div className="lama-chips" hidden={mode !== "chat" || started}>
        {T.chips.map((c) => (
          <button key={c} type="button" className="lama-btn" onClick={() => submit(c)}>
            {c}
          </button>
        ))}
      </div>

      <div
        ref={pastRef}
        className="lama-past"
        tabIndex={0}
        role="log"
        aria-label={LANG === "da" ? "Samtalen" : "The conversation"}
      >
        <div ref={pastInnerRef} />
      </div>

      <div className="lama-wave" aria-hidden="true" style={{ height: `${WAVE_HEIGHT}em` }}>
        <div ref={waveRef} />
        <div ref={rideRef} className="lama-ride" style={{ top: `${RIDE_TOP}em` }} />
      </div>

      <p ref={liveRef} aria-live="polite" className="lama-sr" />

      <button type="button" className="lama-voice" onClick={toggleVoice} aria-pressed={voice}>
        {voice ? T.voiceOn : T.voiceOff}
      </button>

      <footer className="lama-foot">
        {T.footer} · <a href="mailto:core@dejliglama.dk">core@dejliglama.dk</a> ·{" "}
        <a href="https://www.linkedin.com/in/mulvad" rel="noopener">
          LinkedIn
        </a>{" "}
        · <a href="https://world.hey.com/dejliglama" rel="noopener">Blog</a>
      </footer>
    </main>
  );
}
