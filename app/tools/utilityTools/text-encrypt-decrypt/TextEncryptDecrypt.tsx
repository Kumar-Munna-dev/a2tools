"use client";

import { useState } from "react";
import { Lock, Unlock, Eye, EyeOff, Download, WandSparkles, Share2 } from "lucide-react";
import { Alert, CopyButton, Panel, Segmented, downloadText } from "@/app/components/ui/tool-ui";

/* Format (unchanged from earlier versions, so old messages still decrypt):
   base64( salt[16] | iv[12] | AES-256-GCM ciphertext ), key = PBKDF2-SHA256(password, salt, 120 000) */
const ITER = 120000;

const toB64 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/\s+/g, "")), (c) => c.charCodeAt(0));

async function key(password: string, salt: Uint8Array) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: ITER, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encrypt(text: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(password, salt), new TextEncoder().encode(text)));
  const out = new Uint8Array(28 + cipher.length);
  out.set(salt, 0);
  out.set(iv, 16);
  out.set(cipher, 28);
  return toB64(out);
}

async function decrypt(b64: string, password: string) {
  const data = fromB64(b64.trim());
  if (data.length < 29) throw new Error("short");
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(16, 28) }, await key(password, data.slice(0, 16)), data.slice(28));
  return new TextDecoder().decode(plain);
}

function pwScore(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 14) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return Math.min(4, s);
}

export default function TextEncryptDecrypt() {
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setError(null);
    setOutput("");
    if (!input.trim()) return setError(mode === "encrypt" ? "Enter a message to encrypt." : "Paste the encrypted text.");
    if (!password) return setError("Enter a password.");
    if (!window.crypto?.subtle) return setError("Your browser does not support the Web Crypto API (it requires HTTPS).");
    setBusy(true);
    try {
      setOutput(mode === "encrypt" ? await encrypt(input, password) : await decrypt(input, password));
    } catch {
      setError(mode === "decrypt" ? "Decryption failed — the password is wrong or the text was changed." : "Encryption failed.");
    } finally {
      setBusy(false);
    }
  };

  const suggest = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
    const r = crypto.getRandomValues(new Uint32Array(20));
    setPassword([...r].map((x) => chars[x % chars.length]).join(""));
    setShow(true);
  };

  const share = async () => {
    try {
      await navigator.share?.({ title: "Encrypted message", text: output });
    } catch {}
  };

  const score = pwScore(password);

  return (
    <div className="space-y-6">
      <Segmented
        ariaLabel="Mode"
        value={mode}
        onChange={(m) => { setMode(m); setOutput(""); setError(null); setInput(mode !== m && output ? output : input); }}
        options={[
          { value: "encrypt", label: <span className="flex items-center gap-1.5"><Lock className="h-4 w-4" /> Encrypt</span> },
          { value: "decrypt", label: <span className="flex items-center gap-1.5"><Unlock className="h-4 w-4" /> Decrypt</span> },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={mode === "encrypt" ? "Secret message" : "Encrypted text"}>
          <div className="space-y-4">
            <div>
              <label htmlFor="enc-in" className="sr-only">Input</label>
              <textarea id="enc-in" value={input} onChange={(e) => setInput(e.target.value)} className={`textarea min-h-[220px] ${mode === "encrypt" ? "font-sans" : ""}`} placeholder={mode === "encrypt" ? "Type the message you want to protect…" : "Paste the Base64 encrypted text…"} spellCheck={mode === "encrypt"} />
            </div>
            <div>
              <label htmlFor="enc-pw" className="label">Password</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input id="enc-pw" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} autoComplete="new-password" className="input pr-11 font-mono" placeholder="Shared secret" />
                  <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "encrypt" && (
                  <button type="button" onClick={suggest} className="btn-secondary" title="Generate a strong password"><WandSparkles className="h-4 w-4" /></button>
                )}
              </div>
              {mode === "encrypt" && password && (
                <div className="mt-2 grid grid-cols-4 gap-1" aria-label={`Password strength ${score} of 4`}>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1.5 rounded-full ${i <= score ? (score < 2 ? "bg-rose-500" : score < 3 ? "bg-amber-500" : "bg-emerald-500") : "bg-slate-200 dark:bg-slate-800"}`} />
                  ))}
                </div>
              )}
            </div>
            <button type="button" onClick={run} disabled={busy} className="btn-primary w-full">
              {mode === "encrypt" ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {busy ? "Working…" : mode === "encrypt" ? "Encrypt message" : "Decrypt message"}
            </button>
          </div>
        </Panel>

        <Panel
          title={mode === "encrypt" ? "Encrypted output" : "Decrypted message"}
          actions={
            output && (
              <>
                <CopyButton text={output} size="sm" />
                <button type="button" onClick={() => downloadText(output, mode === "encrypt" ? "encrypted.txt" : "decrypted.txt")} className="btn-secondary btn-sm"><Download className="h-4 w-4" /></button>
                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button type="button" onClick={share} className="btn-secondary btn-sm" aria-label="Share"><Share2 className="h-4 w-4" /></button>
                )}
              </>
            )
          }
        >
          {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
          <label htmlFor="enc-out" className="sr-only">Output</label>
          <textarea id="enc-out" readOnly value={output} className={`textarea min-h-[300px] bg-slate-50 dark:bg-slate-900 ${mode === "decrypt" ? "font-sans" : "break-all"}`} placeholder="The result will appear here." />
          <p className="hint">AES-256-GCM · PBKDF2-SHA256 (120,000 iterations) · runs entirely in your browser.</p>
        </Panel>
      </div>
      <Alert kind="warn">Share the password separately from the encrypted text (e.g. by phone). If the password is lost, the message cannot be recovered.</Alert>
    </div>
  );
}
