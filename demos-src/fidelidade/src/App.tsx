import { useEffect, useMemo, useState, type CSSProperties } from "react";
import QRCode from "qrcode";

import {
  addStamp,
  brands,
  cancelLast,
  emptyCard,
  issueQr,
  redeem,
  segments,
  validateQr,
  type Brand,
  type Card,
  type Entry,
  type Qr,
  type QrPurpose,
} from "./loyalty";

type Preview = { purpose: QrPurpose } | null;
type Tab = "cliente" | "atendente" | "painel";

const startCard = (b: Brand): Card => {
  // Começa perto de completar, para a recompensa aparecer logo na demo.
  let c = emptyCard();
  for (let i = 0; i < b.goal - 2; i += 1) c = addStamp(c, b.goal);
  return { ...c, history: c.history.slice(0, 3) };
};

function Cup({ color, size = 34 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="112" fill={color} />
      <path d="M142 164h220v118c0 76-46 120-110 120s-110-44-110-120V164Z" fill="#fff" />
      <path d="M362 202h22c45 0 70 28 70 64s-25 64-70 64h-32" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" />
    </svg>
  );
}

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function QrImage({ token }: { token: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(`gcl:v1:${token}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(setSvg).catch(() => setSvg(""));
  }, [token]);
  return <div className="qr-img" role="img" aria-label="QR temporário" dangerouslySetInnerHTML={{ __html: svg }} />;
}

const LABEL: Record<Entry["kind"], string> = { stamp: "Carimbo registrado", pending: "Compra registrada", redeem: "Recompensa resgatada", cancel: "Lançamento cancelado" };
const time = (t: number) => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function App() {
  const [brand, setBrand] = useState<Brand>(brands[0]);
  const [card, setCard] = useState<Card>(() => startCard(brands[0]));
  const [qr, setQr] = useState<Qr | null>(null);
  const [preview, setPreview] = useState<Preview>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("cliente");
  const now = useNow();

  const secondsLeft = qr ? Math.max(0, Math.ceil((qr.expiresAt - now) / 1000)) : 0;
  const style = useMemo(() => ({ "--brand": brand.color }) as CSSProperties, [brand]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const switchBrand = (b: Brand) => {
    setBrand(b);
    setCard(startCard(b));
    setQr(null);
    setPreview(null);
    setNotice(null);
    setToast(null);
  };

  const scan = (purpose: QrPurpose) => {
    const v = validateQr(qr, purpose);
    if (!v.ok) {
      setPreview(null);
      setNotice({ tone: "err", text: v.reason });
      return;
    }
    setNotice(null);
    setPreview({ purpose });
  };

  const confirm = () => {
    if (!preview) return;
    const v = validateQr(qr, preview.purpose);
    if (!v.ok) {
      setPreview(null);
      setNotice({ tone: "err", text: v.reason });
      return;
    }
    setQr((q) => (q ? { ...q, used: true } : q));
    if (preview.purpose === "stamp") {
      const next = addStamp(card, brand.goal);
      setCard(next);
      setNotice({ tone: "ok", text: card.rewardReady ? "Compra registrada e guardada para o próximo cartão." : "Carimbo registrado." });
      setToast(next.rewardReady && !card.rewardReady ? `Cartão completo! Você ganhou ${brand.reward}.` : "Novo carimbo no seu cartão.");
    } else {
      setCard(redeem(card, brand.goal));
      setNotice({ tone: "ok", text: "Recompensa resgatada. Um novo cartão começou." });
      setToast("Recompensa resgatada. Bom proveito!");
    }
    setPreview(null);
  };

  const qrActive = qr && !qr.used && secondsLeft > 0;

  return (
    <div className="app" style={style}>
      <header className="top">
        <div className="brands" role="radiogroup" aria-label="Marca (white label)">
          <span className="top-label">White label:</span>
          {brands.map((b) => (
            <button key={b.id} role="radio" aria-checked={b.id === brand.id} className={b.id === brand.id ? "on" : ""} onClick={() => switchBrand(b)} style={{ "--c": b.color } as CSSProperties}>
              <span className="swatch" /> {b.name}
            </button>
          ))}
        </div>
        <div className="tabs" role="tablist">
          {(["cliente", "atendente", "painel"] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
              {t === "cliente" ? "Cliente" : t === "atendente" ? "Atendente" : "Painel"}
            </button>
          ))}
        </div>
      </header>

      <main className="stage">
        {/* Cliente */}
        <section className={`device ${tab === "cliente" ? "show" : ""}`} aria-label="Celular do cliente">
          <p className="device-label">Celular do cliente</p>
          <div className="phone">
            <div className="ph-head">
              <Cup color={brand.color} size={30} />
              <div>
                <strong>{brand.name}</strong>
                <span>Olá, Ana</span>
              </div>
            </div>
            <div className="ph-body">
              <div className="loyalty">
                <p className="eyebrow">Seu cartão</p>
                <p className="count">
                  <strong>{card.stamps}</strong> de {brand.goal}
                </p>
                <div className="stamps" style={{ gridTemplateColumns: `repeat(${brand.goal <= 6 ? brand.goal : brand.goal === 8 ? 4 : 5}, 1fr)` }}>
                  {Array.from({ length: brand.goal }, (_, i) => (
                    <span key={i} className={i < card.stamps ? "stamp on" : "stamp"}>
                      {i < card.stamps ? "✓" : i + 1}
                    </span>
                  ))}
                </div>
                <p className="rule">
                  1 carimbo por compra a partir de {brand.minimum}. Prêmio: {brand.reward}.
                </p>
                {card.pending ? <p className="pending">+{card.pending} compra(s) guardada(s) para o próximo cartão</p> : null}
              </div>
              {card.rewardReady ? <div className="reward">🎉 Recompensa disponível: {brand.reward}</div> : null}

              {qrActive ? (
                <div className="qr-box">
                  <QrImage token={qr.token} />
                  <p>
                    <strong>{qr.purpose === "stamp" ? "QR de compra" : "QR de resgate"}</strong> · vale por {secondsLeft}s
                  </p>
                  <div className="ttl">
                    <span style={{ width: `${(secondsLeft / 60) * 100}%` }} />
                  </div>
                  <small>Mostre ao atendente. Cada QR vale uma vez.</small>
                </div>
              ) : (
                <div className="qr-actions">
                  <button className="btn" onClick={() => { setQr(issueQr("stamp")); setNotice(null); }}>
                    Mostrar QR para registrar compra
                  </button>
                  {card.rewardReady ? (
                    <button className="btn ghost" onClick={() => { setQr(issueQr("redeem")); setNotice(null); }}>
                      Usar recompensa
                    </button>
                  ) : null}
                  {qr && (qr.used || secondsLeft === 0) ? <small className="muted">{qr.used ? "O QR anterior já foi usado." : "O QR anterior expirou."}</small> : null}
                </div>
              )}

              <p className="eyebrow">Histórico</p>
              <ul className="hist">
                {card.history.length === 0 ? <li className="muted">Nenhum lançamento ainda.</li> : null}
                {card.history.slice(0, 5).map((h) => (
                  <li key={h.id}>
                    <span>{LABEL[h.kind]}</span>
                    <small>{h.note ?? time(h.at)}</small>
                  </li>
                ))}
              </ul>
            </div>
            {toast ? <div className="toast">{toast}</div> : null}
          </div>
        </section>

        {/* Atendente */}
        <section className={`device ${tab === "atendente" ? "show" : ""}`} aria-label="Celular do atendente">
          <p className="device-label">Celular do atendente</p>
          <div className="phone">
            <div className="ph-head dark">
              <Cup color={brand.color} size={30} />
              <div>
                <strong>Atendimento</strong>
                <span>{brand.name}</span>
              </div>
            </div>
            <div className="ph-body">
              <div className="scanner" aria-hidden="true">
                <div className={`viewfinder ${qrActive ? "has-qr" : ""}`}>{qrActive ? <QrImage token={qr.token} /> : <span>Aponte a câmera para o QR do cliente</span>}</div>
              </div>
              {!preview ? (
                <div className="qr-actions">
                  <button className="btn" onClick={() => scan("stamp")}>
                    Ler QR de compra
                  </button>
                  <button className="btn ghost" onClick={() => scan("redeem")}>
                    Ler QR de resgate
                  </button>
                </div>
              ) : (
                <div className="preview">
                  <p className="eyebrow">Conferir antes de confirmar</p>
                  <p>
                    <strong>Ana S.</strong> · cartão {card.stamps}/{brand.goal}
                  </p>
                  <p className="muted">{preview.purpose === "stamp" ? `Compra elegível a partir de ${brand.minimum}?` : `Entregar: ${brand.reward}`}</p>
                  <div className="qr-actions row">
                    <button className="btn" onClick={confirm}>
                      {preview.purpose === "stamp" ? "Confirmar carimbo" : "Confirmar resgate"}
                    </button>
                    <button className="btn ghost" onClick={() => setPreview(null)}>
                      Voltar
                    </button>
                  </div>
                </div>
              )}
              {notice ? <p className={`notice ${notice.tone}`}>{notice.text}</p> : null}
              <button
                className="link"
                onClick={() => {
                  const next = cancelLast(card);
                  if (next === card) setNotice({ tone: "err", text: "Não há carimbo para cancelar neste cartão." });
                  else {
                    setCard(next);
                    setNotice({ tone: "ok", text: "Último lançamento cancelado, com motivo no histórico." });
                  }
                }}
              >
                Cancelar último carimbo (com motivo)
              </button>
              <p className="muted small">Ler o QR só mostra a prévia. Nada muda no cartão até o atendente confirmar.</p>
            </div>
          </div>
        </section>

        {/* Painel */}
        <section className={`device wide ${tab === "painel" ? "show" : ""}`} aria-label="Painel da loja">
          <p className="device-label">Painel da loja</p>
          <div className="panel">
            <div className="panel-head">
              <strong>{brand.name}</strong>
              <span>Clientes por momento</span>
            </div>
            <div className="segs">
              {segments.map((s) => (
                <div key={s.id} className={`seg ${s.tone}`}>
                  <strong>{s.count}</strong>
                  <span>{s.name}</span>
                  <small>{s.rule}</small>
                </div>
              ))}
            </div>
            <p className="eyebrow">Para chamar de volta</p>
            <ul className="hist">
              <li>
                <span>Marina L.</span>
                <small>Em risco · 74 dias</small>
              </li>
              <li>
                <span>Rafael T.</span>
                <small>Atenção · 45 dias</small>
              </li>
              <li>
                <span>Júlia P.</span>
                <small>Atenção · 38 dias</small>
              </li>
            </ul>
            <p className="muted small">Números de exemplo. No sistema real, saem do histórico de carimbos de cada loja, e cada loja só enxerga os próprios clientes.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
