import { useEffect, useRef, useState, type ReactNode } from "react";

import { api, type Column, type Issue, type Reply } from "./api";

type Msg = { id: number; from: "me" | "bot"; body: ReactNode; time: string };

const SUGGESTIONS = ["po-check", "AGE-2 implementei, mas faltam testes", "AGE-4 comecei a trabalhar", "AGE-2 testado e aprovado", "AGE-7 travou, aguardando retorno", "ajuda"];

const now = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

function Help() {
  return (
    <>
      <p>Posso fazer duas coisas por aqui:</p>
      <ul>
        <li>
          <code>po-check</code>: leio o board junto com o briefing do projeto e digo o que priorizar e o que refinar.
        </li>
        <li>
          <code>AGE-2 finalizei essa task</code>: entendo a frase, atualizo o status da issue e deixo um comentário.
        </li>
      </ul>
      <p className="muted">
        Exemplos: “comecei a trabalhar” → em andamento · “travou”, “aguardando retorno” → bloqueada · “implementei, mas faltam testes” → em validação · “testado e
        aprovado” → concluída. Erros pequenos de digitação também passam, como “bloqueadoo”.
      </p>
    </>
  );
}

function renderReply(r: Reply): ReactNode {
  switch (r.kind) {
    case "help":
      return <Help />;
    case "unknown":
      return (
        <>
          <p>Não entendi.</p>
          <Help />
        </>
      );
    case "ask-issue":
      return <p>Entendi o status. De qual issue você está falando? Responda com a chave, por exemplo AGE-4.</p>;
    case "not-found":
      return <p>Não achei a issue {r.key} no board.</p>;
    case "not-understood":
      return (
        <>
          <p>Não consegui entender “{r.message}” como um status.</p>
          <Help />
        </>
      );
    case "status":
      return (
        <>
          <p>
            Entendi como <strong>{r.target}</strong>.
          </p>
          <div className="embed">
            <span className="embed-key">{r.key}</span> {r.title}
            <div className="embed-move">
              {r.from} → <strong>{r.to}</strong> {r.changed ? "" : "(já estava aqui)"}
            </div>
            <div className="embed-note">Comentário no Linear: “Status atualizado pelo ClawDex a partir de: {r.message}”</div>
          </div>
        </>
      );
    case "po-check":
      return (
        <>
          <p>
            <strong>po-check · {r.project}</strong>
          </p>
          <div className="counts">
            <span>{r.summary.pending} pendentes</span>
            <span>{r.summary.inProgress} em andamento</span>
            <span>{r.summary.done} concluídas</span>
          </div>
          <p className="label">Leitura de PO</p>
          {r.reading.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="label">Próximo foco</p>
          <ol>
            {r.focus.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
          {r.refine.length ? (
            <>
              <p className="label">Para refinar</p>
              {r.refine.map((s) => (
                <div className="embed" key={s.key}>
                  <span className="embed-key">{s.key}</span> “{s.title}”
                  <div className="embed-move">
                    {s.reason} · sugestão: <strong>{s.suggestion}</strong>
                  </div>
                  <div className="embed-note">{s.connection}</div>
                </div>
              ))}
            </>
          ) : null}
        </>
      );
  }
}

export default function App() {
  const [project, setProject] = useState("Agenda Fácil");
  const [columns, setColumns] = useState<Column[]>([]);
  const [seed, setSeed] = useState<Issue[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [offline, setOffline] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [tab, setTab] = useState<"chat" | "board">("chat");
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    {
      id: 1,
      from: "bot",
      time: now(),
      body: (
        <>
          <p>
            Oi! Sou o <strong>ClawDex</strong>, o PO do projeto <strong>Agenda Fácil</strong>. Leio o board do Linear junto com o briefing do produto.
          </p>
          <Help />
        </>
      ),
    },
  ]);
  const idRef = useRef(2);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (!flash) return undefined;
    const id = window.setTimeout(() => setFlash(null), 2200);
    return () => window.clearTimeout(id);
  }, [flash]);

  const push = (from: Msg["from"], body: ReactNode) => setMsgs((m) => [...m, { id: idRef.current++, from, body, time: now() }]);

  useEffect(() => {
    api
      .initial()
      .then((d) => {
        setProject(d.project);
        setColumns(d.columns);
        setSeed(d.issues);
        setIssues(d.issues);
      })
      .catch(() => setOffline(true));
  }, []);

  const send = async (raw: string) => {
    const message = raw.trim();
    if (!message || typing) return;
    push("me", <p>{message}</p>);
    setText("");
    setTyping(true);
    const started = Date.now();
    try {
      const d = await api.send({ message, issues: issues.map(({ key, status }) => ({ key, status })), pending });
      const before = new Map(issues.map((i) => [i.key, i.status]));
      const moved = d.issues.find((i) => before.get(i.key) !== i.status);
      await new Promise((r) => window.setTimeout(r, Math.max(0, 500 - (Date.now() - started))));
      setIssues(d.issues);
      setPending(d.pending);
      if (moved) setFlash(moved.key);
      push("bot", renderReply(d.reply));
    } catch {
      push("bot", <p>Não consegui falar com o agente agora. Tente de novo em instantes.</p>);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="app">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "chat"} className={tab === "chat" ? "on" : ""} onClick={() => setTab("chat")}>
          Discord
        </button>
        <button role="tab" aria-selected={tab === "board"} className={tab === "board" ? "on" : ""} onClick={() => setTab("board")}>
          Board do Linear
        </button>
      </div>
      <section className={`chat ${tab === "chat" ? "show" : ""}`} aria-label="Conversa com o ClawDex no Discord">
        <header className="chat-head">
          <span className="hash">#</span> agenda-facil
          <span className="chat-sub">canal do time · ClawDex online</span>
        </header>
        <div className="msgs" ref={listRef} aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={`msg ${m.from}`}>
              <span className={`av ${m.from}`}>{m.from === "bot" ? "C" : "V"}</span>
              <div className="msg-body">
                <div className="msg-meta">
                  <strong>{m.from === "bot" ? "ClawDex" : "Você"}</strong>
                  {m.from === "bot" ? <span className="botTag">APP</span> : null}
                  <span className="time">{m.time}</span>
                </div>
                {m.body}
              </div>
            </div>
          ))}
          {typing ? <div className="typing">ClawDex está digitando…</div> : null}
        </div>
        <div className="chips">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Conversar em #agenda-facil" aria-label="Mensagem" />
          <button type="submit" disabled={!text.trim()}>
            Enviar
          </button>
        </form>
      </section>
      <section className={`board ${tab === "board" ? "show" : ""}`} aria-label="Board do Linear">
        <header className="board-head">
          <strong>{project}</strong>
          <button
            className="reset"
            onClick={() => {
              setIssues(seed);
              setFlash(null);
            }}
          >
            Restaurar board
          </button>
        </header>
        <div className="cols">
          {offline ? <p className="offline">O agente está fora do ar no momento.</p> : null}
          {columns.map((c) => {
            const list = issues.filter((i) => i.status === c.id);
            return (
              <div className={`col col-${c.id}`} key={c.id}>
                <p className="col-title">
                  <span className="dot" /> {c.name} <em>{list.length}</em>
                </p>
                {list.map((i) => (
                  <div key={i.key} className={`issue ${flash === i.key ? "flash" : ""}`}>
                    <span className="issue-key">{i.key}</span>
                    {i.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
