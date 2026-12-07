"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import jsQR from "jsqr";
import { Download, Camera, ImageUp, StopCircle, ExternalLink, QrCode, ScanLine } from "lucide-react";
import { Alert, CopyButton, Panel, Segmented, Slider, Toggle, downloadBlob } from "@/app/components/ui/tool-ui";

type Kind = "url" | "text" | "wifi" | "email" | "phone" | "sms" | "vcard" | "upi";
const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

function Input({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <div>
      <label className="label">
        {label}
        <input {...rest} value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1.5 font-normal" />
      </label>
    </div>
  );
}

function Generator() {
  const [kind, setKind] = useState<Kind>("url");
  const [f, setF] = useState<Record<string, string>>({ url: "https://a2tool.com", enc: "WPA", cc: "+91" });
  const set = (k: string) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const [fg, setFg] = useState("#0f172a");
  const [bg, setBg] = useState("#ffffff");
  const [size, setSize] = useState(320);
  const [margin, setMargin] = useState(true);
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [logo, setLogo] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const value = useMemo(() => {
    switch (kind) {
      case "url": return f.url?.trim() || "";
      case "text": return f.text ?? "";
      case "wifi": return f.ssid ? `WIFI:T:${f.enc === "nopass" ? "nopass" : f.enc};S:${esc(f.ssid)};${f.enc !== "nopass" ? `P:${esc(f.pass ?? "")};` : ""}${f.hidden === "1" ? "H:true;" : ""};` : "";
      case "email": return f.to ? `mailto:${f.to}?subject=${encodeURIComponent(f.subject ?? "")}&body=${encodeURIComponent(f.body ?? "")}` : "";
      case "phone": return f.tel ? `tel:${f.tel.replace(/\s/g, "")}` : "";
      case "sms": return f.smsto ? `SMSTO:${f.smsto.replace(/\s/g, "")}:${f.msg ?? ""}` : "";
      case "upi": return f.vpa ? `upi://pay?pa=${encodeURIComponent(f.vpa)}&pn=${encodeURIComponent(f.payee ?? "")}${f.amount ? `&am=${f.amount}` : ""}&cu=INR${f.note ? `&tn=${encodeURIComponent(f.note)}` : ""}` : "";
      case "vcard":
        return f.name
          ? ["BEGIN:VCARD", "VERSION:3.0", `N:${esc(f.last ?? "")};${esc(f.name)}`, `FN:${esc(`${f.name} ${f.last ?? ""}`.trim())}`, f.org && `ORG:${esc(f.org)}`, f.title && `TITLE:${esc(f.title)}`, f.vtel && `TEL;TYPE=CELL:${f.vtel}`, f.vemail && `EMAIL:${f.vemail}`, f.web && `URL:${f.web}`, "END:VCARD"].filter(Boolean).join("\n")
          : "";
    }
  }, [kind, f]);

  const lowContrast = fg.toLowerCase() === bg.toLowerCase();

  const download = (type: "png" | "svg") => {
    if (!value) return;
    if (type === "png") {
      const c = wrapRef.current?.querySelector("canvas");
      c?.toBlob((b) => b && downloadBlob(b, `qr-${kind}.png`), "image/png");
    } else {
      const svg = wrapRef.current?.querySelector("svg");
      if (svg) downloadBlob(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }), `qr-${kind}.svg`);
    }
  };

  const imageSettings = logo ? { src: logo, height: size * 0.2, width: size * 0.2, excavate: true } : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Panel title="Content">
          <div className="mb-5 flex flex-wrap gap-2">
            {([["url", "URL"], ["text", "Text"], ["wifi", "WiFi"], ["upi", "UPI payment"], ["vcard", "Contact"], ["email", "Email"], ["phone", "Phone"], ["sms", "SMS"]] as [Kind, string][]).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setKind(k)} className={`chip ${kind === k ? "chip-active" : ""}`}>{l}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {kind === "url" && <div className="sm:col-span-2"><Input label="Website URL" type="url" value={f.url ?? ""} onChange={set("url")} placeholder="https://example.com" /></div>}
            {kind === "text" && (
              <div className="sm:col-span-2">
                <label className="label">Text<textarea value={f.text ?? ""} onChange={(e) => set("text")(e.target.value)} className="input mt-1.5 min-h-32 font-normal" placeholder="Any text…" maxLength={1500} /></label>
              </div>
            )}
            {kind === "wifi" && (
              <>
                <Input label="Network name (SSID)" value={f.ssid ?? ""} onChange={set("ssid")} />
                <Input label="Password" value={f.pass ?? ""} onChange={set("pass")} disabled={f.enc === "nopass"} />
                <label className="label">Security
                  <select value={f.enc} onChange={(e) => set("enc")(e.target.value)} className="input mt-1.5 font-normal">
                    <option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">None</option>
                  </select>
                </label>
                <div className="flex items-end"><Toggle checked={f.hidden === "1"} onChange={(v) => set("hidden")(v ? "1" : "")} label="Hidden network" /></div>
              </>
            )}
            {kind === "upi" && (
              <>
                <Input label="UPI ID (VPA)" value={f.vpa ?? ""} onChange={set("vpa")} placeholder="name@bank" />
                <Input label="Payee name" value={f.payee ?? ""} onChange={set("payee")} />
                <Input label="Amount (₹, optional)" type="number" value={f.amount ?? ""} onChange={set("amount")} min={0} />
                <Input label="Note (optional)" value={f.note ?? ""} onChange={set("note")} />
              </>
            )}
            {kind === "vcard" && (
              <>
                <Input label="First name" value={f.name ?? ""} onChange={set("name")} />
                <Input label="Last name" value={f.last ?? ""} onChange={set("last")} />
                <Input label="Phone" type="tel" value={f.vtel ?? ""} onChange={set("vtel")} />
                <Input label="Email" type="email" value={f.vemail ?? ""} onChange={set("vemail")} />
                <Input label="Company" value={f.org ?? ""} onChange={set("org")} />
                <Input label="Job title" value={f.title ?? ""} onChange={set("title")} />
                <div className="sm:col-span-2"><Input label="Website" value={f.web ?? ""} onChange={set("web")} /></div>
              </>
            )}
            {kind === "email" && (
              <>
                <div className="sm:col-span-2"><Input label="To" type="email" value={f.to ?? ""} onChange={set("to")} /></div>
                <div className="sm:col-span-2"><Input label="Subject" value={f.subject ?? ""} onChange={set("subject")} /></div>
                <div className="sm:col-span-2"><label className="label">Message<textarea value={f.body ?? ""} onChange={(e) => set("body")(e.target.value)} className="input mt-1.5 min-h-24 font-normal" /></label></div>
              </>
            )}
            {kind === "phone" && <Input label="Phone number" type="tel" value={f.tel ?? ""} onChange={set("tel")} placeholder="+91 98765 43210" />}
            {kind === "sms" && (
              <>
                <Input label="Phone number" type="tel" value={f.smsto ?? ""} onChange={set("smsto")} />
                <div className="sm:col-span-2"><label className="label">Message<textarea value={f.msg ?? ""} onChange={(e) => set("msg")(e.target.value)} className="input mt-1.5 min-h-24 font-normal" /></label></div>
              </>
            )}
          </div>
        </Panel>

        <Panel title="Design">
          <div className="grid gap-5 sm:grid-cols-2">
            {[["Foreground", fg, setFg], ["Background", bg, setBg]].map(([l, v, s]) => (
              <div key={l as string}>
                <span className="label">{l as string}</span>
                <div className="flex gap-2">
                  <input type="color" value={v as string} onChange={(e) => (s as (x: string) => void)(e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border border-slate-300 bg-transparent p-1 dark:border-slate-700" aria-label={`${l} colour`} />
                  <input value={v as string} onChange={(e) => (s as (x: string) => void)(e.target.value)} className="input font-mono" aria-label={`${l} hex`} />
                </div>
              </div>
            ))}
            <Slider label="Size" value={size} onChange={setSize} min={128} max={1024} step={32} suffix=" px" />
            <div>
              <span className="label">Error correction</span>
              <Segmented ariaLabel="Error correction" value={level} onChange={setLevel} options={[{ value: "L", label: "L 7%" }, { value: "M", label: "M 15%" }, { value: "Q", label: "Q 25%" }, { value: "H", label: "H 30%" }]} />
            </div>
            <Toggle checked={margin} onChange={setMargin} label="Quiet-zone margin" />
            <div>
              <span className="label">Logo in centre (optional)</span>
              <div className="flex gap-2">
                <label className="btn-secondary btn-sm">
                  <ImageUp className="h-4 w-4" /> {logo ? "Change" : "Add logo"}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) { const r = new FileReader(); r.onload = () => { setLogo(r.result as string); setLevel("H"); }; r.readAsDataURL(file); } }} />
                </label>
                {logo && <button type="button" onClick={() => setLogo(null)} className="btn-ghost btn-sm">Remove</button>}
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <Panel title="Preview">
          <div ref={wrapRef} className="flex flex-col items-center">
            <div className="checkerboard flex w-full items-center justify-center rounded-2xl p-6">
              {value ? (
                <>
                  <QRCodeCanvas value={value} size={size} fgColor={fg} bgColor={bg} level={level} marginSize={margin ? 4 : 0} imageSettings={imageSettings} className="h-auto max-w-full rounded-lg shadow-lg" style={{ width: Math.min(size, 300), height: "auto" }} />
                  <QRCodeSVG value={value} size={size} fgColor={fg} bgColor={bg} level={level} marginSize={margin ? 4 : 0} imageSettings={imageSettings} className="hidden" />
                </>
              ) : (
                <div className="flex h-60 flex-col items-center justify-center text-center text-sm text-slate-500"><QrCode className="mb-2 h-12 w-12 text-slate-300 dark:text-slate-600" /> Fill in the content to create your QR code</div>
              )}
            </div>
            {lowContrast && <div className="mt-3 w-full"><Alert kind="warn">Foreground and background are the same colour — the code won&apos;t scan.</Alert></div>}
            <div className="mt-4 grid w-full grid-cols-2 gap-2">
              <button type="button" onClick={() => download("png")} disabled={!value} className="btn-primary"><Download className="h-4 w-4" /> PNG</button>
              <button type="button" onClick={() => download("svg")} disabled={!value} className="btn-secondary"><Download className="h-4 w-4" /> SVG</button>
            </div>
            <p className="hint mt-3 text-center">Static QR code — it never expires and isn&apos;t tracked.</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Scanner() {
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRunning(false);
  };
  useEffect(() => stop, []);

  const decodeFrom = (source: CanvasImageSource, w: number, h: number) => {
    const c = document.createElement("canvas");
    const scale = Math.min(1, 1200 / Math.max(w, h));
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(source, 0, 0, c.width, c.height);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    return jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
  };

  const startCamera = async () => {
    setError(null);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
      setRunning(true);
      const tick = () => {
        if (v.readyState >= 2) {
          const r = decodeFrom(v, v.videoWidth, v.videoHeight);
          if (r) {
            setResult(r);
            stop();
            return;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setError("Camera access was denied or no camera is available. You can scan from an image instead.");
    }
  };

  const fromFile = (file?: File) => {
    if (!file) return;
    setError(null);
    setResult(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const r = decodeFrom(img, img.naturalWidth, img.naturalHeight);
      if (r) setResult(r);
      else setError("No QR code found in this image. Try a clearer or closer picture.");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const isUrl = result && /^https?:\/\//i.test(result);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Scan a QR code">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-900">
          <video ref={videoRef} playsInline muted className={`h-full w-full object-cover ${running ? "" : "hidden"}`} />
          {running ? (
            <div className="pointer-events-none absolute inset-[15%] rounded-2xl border-4 border-white/80 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
              <ScanLine className="h-16 w-16" />
              <p className="text-sm">Use your camera or upload an image</p>
            </div>
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {running ? (
            <button type="button" onClick={stop} className="btn-danger"><StopCircle className="h-4 w-4" /> Stop</button>
          ) : (
            <button type="button" onClick={startCamera} className="btn-primary"><Camera className="h-4 w-4" /> Use camera</button>
          )}
          <label className="btn-secondary">
            <ImageUp className="h-4 w-4" /> From image
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => fromFile(e.target.files?.[0])} />
          </label>
        </div>
      </Panel>
      <Panel title="Result">
        {error && <Alert kind="error">{error}</Alert>}
        {result ? (
          <div className="space-y-4">
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-50 p-4 font-mono text-sm text-slate-900 dark:bg-slate-950 dark:text-slate-100">{result}</pre>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={result} />
              {isUrl && <a href={result} target="_blank" rel="noopener noreferrer nofollow" className="btn-secondary"><ExternalLink className="h-4 w-4" /> Open link</a>}
              <button type="button" onClick={startCamera} className="btn-ghost">Scan another</button>
            </div>
            {isUrl && <p className="hint">Check the link carefully before opening it.</p>}
          </div>
        ) : (
          !error && <p className="text-sm text-slate-500 dark:text-slate-400">The decoded content will appear here. Scanning happens on your device.</p>
        )}
      </Panel>
    </div>
  );
}

export default function QRCodeGenerator() {
  const [tab, setTab] = useState<"create" | "scan">("create");
  return (
    <div className="space-y-6">
      <Segmented
        ariaLabel="Mode"
        value={tab}
        onChange={setTab}
        options={[
          { value: "create", label: <span className="flex items-center gap-1.5"><QrCode className="h-4 w-4" /> Create QR</span> },
          { value: "scan", label: <span className="flex items-center gap-1.5"><ScanLine className="h-4 w-4" /> Scan QR</span> },
        ]}
      />
      {tab === "create" ? <Generator /> : <Scanner />}
    </div>
  );
}
