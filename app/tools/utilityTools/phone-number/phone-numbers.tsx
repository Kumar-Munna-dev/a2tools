"use client";

import { useMemo, useState } from "react";
import { Phone, CheckCircle2, XCircle, Info } from "lucide-react";
import { Alert, CopyButton, Panel } from "@/app/components/ui/tool-ui";

/** [ISO, name, dial code, valid national-number lengths, lat, lng, map span°] */
type C = [string, string, string, number[], number, number, number];
const COUNTRIES: C[] = [
  ["IN", "India", "91", [10], 22.5, 79, 14], ["US", "United States", "1", [10], 39.8, -98.6, 30], ["CA", "Canada", "1", [10], 56.1, -106.3, 40],
  ["GB", "United Kingdom", "44", [9, 10], 54, -2.5, 8], ["AU", "Australia", "61", [9], -25.3, 133.8, 35], ["AE", "United Arab Emirates", "971", [8, 9], 24.3, 54.4, 4],
  ["SA", "Saudi Arabia", "966", [9], 23.9, 45.1, 15], ["PK", "Pakistan", "92", [9, 10], 30.4, 69.3, 12], ["BD", "Bangladesh", "880", [10], 23.7, 90.4, 5],
  ["NP", "Nepal", "977", [8, 10], 28.4, 84.1, 6], ["LK", "Sri Lanka", "94", [9], 7.9, 80.8, 3], ["DE", "Germany", "49", [10, 11], 51.2, 10.4, 8],
  ["FR", "France", "33", [9], 46.6, 2.2, 9], ["IT", "Italy", "39", [9, 10], 42.5, 12.6, 10], ["ES", "Spain", "34", [9], 40.4, -3.7, 9],
  ["NL", "Netherlands", "31", [9], 52.1, 5.3, 3], ["BE", "Belgium", "32", [8, 9], 50.5, 4.5, 2.5], ["CH", "Switzerland", "41", [9], 46.8, 8.2, 3],
  ["SE", "Sweden", "46", [7, 8, 9], 62, 15, 14], ["NO", "Norway", "47", [8], 64.5, 11, 15], ["DK", "Denmark", "45", [8], 56, 10, 4],
  ["IE", "Ireland", "353", [9], 53.4, -8, 4], ["PT", "Portugal", "351", [9], 39.6, -8, 5], ["PL", "Poland", "48", [9], 52, 19.1, 8],
  ["RU", "Russia", "7", [10], 61.5, 100, 60], ["TR", "Turkey", "90", [10], 39, 35, 12], ["IL", "Israel", "972", [8, 9], 31.4, 35, 3],
  ["EG", "Egypt", "20", [10], 26.8, 30.8, 10], ["ZA", "South Africa", "27", [9], -30.6, 22.9, 12], ["NG", "Nigeria", "234", [10], 9.1, 8.7, 10],
  ["KE", "Kenya", "254", [9], 0, 37.9, 8], ["CN", "China", "86", [11], 35.9, 104.2, 35], ["JP", "Japan", "81", [9, 10], 36.2, 138.3, 14],
  ["KR", "South Korea", "82", [9, 10], 36.5, 127.9, 5], ["SG", "Singapore", "65", [8], 1.35, 103.8, 0.5], ["MY", "Malaysia", "60", [9, 10], 4.2, 102, 12],
  ["ID", "Indonesia", "62", [9, 10, 11, 12], -2.5, 118, 30], ["TH", "Thailand", "66", [9], 15.9, 101, 12], ["PH", "Philippines", "63", [10], 12.9, 121.8, 14],
  ["VN", "Vietnam", "84", [9, 10], 14.1, 108.3, 14], ["HK", "Hong Kong", "852", [8], 22.3, 114.2, 0.6], ["NZ", "New Zealand", "64", [8, 9, 10], -41, 174, 14],
  ["BR", "Brazil", "55", [10, 11], -14.2, -51.9, 35], ["MX", "Mexico", "52", [10], 23.6, -102.5, 25], ["AR", "Argentina", "54", [10], -38.4, -63.6, 30],
  ["CO", "Colombia", "57", [10], 4.6, -74.3, 12], ["CL", "Chile", "56", [9], -35.7, -71.5, 30], ["QA", "Qatar", "974", [8], 25.3, 51.2, 1.5],
  ["KW", "Kuwait", "965", [8], 29.3, 47.5, 1.5], ["OM", "Oman", "968", [8], 21.5, 55.9, 8], ["BH", "Bahrain", "973", [8], 26, 50.6, 0.6],
];

const flag = (iso: string) => String.fromCodePoint(...[...iso].map((c) => 127397 + c.charCodeAt(0)));

function groupNational(n: string, iso: string) {
  if (iso === "US" || iso === "CA") return n.length === 10 ? `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}` : n;
  if (iso === "IN") return n.length === 10 ? `${n.slice(0, 5)} ${n.slice(5)}` : n;
  return n.replace(/(\d{3,4})(?=(\d{3,4})+$)/g, "$1 ").trim();
}

function detect(digits: string): C | null {
  // longest matching dial code wins (e.g. 971 before 97)
  for (const len of [3, 2, 1]) {
    const code = digits.slice(0, len);
    const matches = COUNTRIES.filter((c) => c[2] === code);
    if (matches.length) {
      if (code === "1") {
        const canadaAreas = ["204", "226", "236", "249", "250", "289", "306", "343", "365", "403", "416", "418", "431", "437", "438", "450", "506", "514", "519", "548", "579", "581", "587", "604", "613", "639", "647", "672", "705", "709", "778", "780", "782", "807", "819", "825", "867", "873", "902", "905"];
        return canadaAreas.includes(digits.slice(1, 4)) ? matches.find((m) => m[0] === "CA")! : matches.find((m) => m[0] === "US")!;
      }
      return matches[0];
    }
  }
  return null;
}

export default function PhoneNumberLookup() {
  const [iso, setIso] = useState("IN");
  const [input, setInput] = useState("");

  const res = useMemo((): { error: string } | { country: C; national: string; valid: boolean; type: string; e164: string; intl: string; local: string } | null => {
    const raw = input.trim();
    if (!raw) return null;
    let digits = raw.replace(/[^\d+]/g, "");
    let country: C | null = null;
    if (digits.startsWith("+") || digits.startsWith("00")) {
      digits = digits.replace(/^\+|^00/, "");
      country = detect(digits);
      if (!country) return { error: "Unknown country code." };
      digits = digits.slice(country[2].length);
    } else {
      country = COUNTRIES.find((c) => c[0] === iso)!;
      digits = digits.replace(/^0+/, ""); // drop trunk prefix like 0 in 09876…
      if (digits.startsWith(country[2]) && digits.length > Math.max(...country[3])) digits = digits.slice(country[2].length);
    }
    const valid = country[3].includes(digits.length);
    let type = "Unknown";
    if (country[0] === "IN") type = /^[6-9]/.test(digits) ? "Mobile" : "Landline";
    else if (country[0] === "GB") type = digits.startsWith("7") ? "Mobile" : "Landline";
    else if (country[0] === "US" || country[0] === "CA") type = "Mobile or landline";
    else if (country[0] === "AE") type = digits.startsWith("5") ? "Mobile" : "Landline";
    else if (country[0] === "AU") type = digits.startsWith("4") ? "Mobile" : "Landline";
    return {
      country,
      national: digits,
      valid,
      type,
      e164: `+${country[2]}${digits}`,
      intl: `+${country[2]} ${groupNational(digits, country[0])}`,
      local: country[0] === "IN" || country[0] === "GB" ? `0${groupNational(digits, country[0])}` : groupNational(digits, country[0]),
    };
  }, [input, iso]);

  const c = res && "country" in res ? res.country : COUNTRIES.find((x) => x[0] === iso)!;
  const bbox = `${c[5] - c[6]},${c[4] - c[6] * 0.6},${c[5] + c[6]},${c[4] + c[6] * 0.6}`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Panel title="Enter a phone number">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
              <div>
                <label htmlFor="ph-country" className="label">Country</label>
                <select id="ph-country" value={iso} onChange={(e) => setIso(e.target.value)} className="input">
                  {[...COUNTRIES].sort((a, b) => a[1].localeCompare(b[1])).map((x) => (
                    <option key={x[0]} value={x[0]}>{flag(x[0])} {x[1]} (+{x[2]})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ph-num" className="label">Phone number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    id="ph-num"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="98765 43210 or +44 7911 123456"
                    className="input pl-10 text-base"
                  />
                </div>
              </div>
            </div>
            <p className="hint">Tip: start with + to detect the country automatically.</p>
          </div>
        </Panel>

        {res && "error" in res && <Alert kind="error">{res.error}</Alert>}

        {res && "country" in res && (
          <Panel title="Result">
            <div className={`mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${res.valid ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"}`}>
              {res.valid ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              {res.valid ? "Valid length for this country" : `Unusual length — ${res.country[1]} numbers have ${res.country[3].join(" or ")} digits (you entered ${res.national.length})`}
            </div>
            <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {[
                ["Country", `${flag(res.country[0])} ${res.country[1]}`],
                ["Country code", `+${res.country[2]}`],
                ["Number type", res.type],
                ["International", res.intl],
                ["E.164", res.e164],
                ["National", res.local],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                    <span className="font-mono">{v}</span>
                    {["International", "E.164"].includes(k) && <CopyButton text={v} label="" size="sm" className="btn-ghost" />}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${res.e164}`} className="btn-secondary btn-sm">Call</a>
              <a href={`https://wa.me/${res.e164.slice(1)}`} target="_blank" rel="noopener noreferrer nofollow" className="btn-secondary btn-sm">Open in WhatsApp</a>
              <a href={`sms:${res.e164}`} className="btn-secondary btn-sm">Send SMS</a>
            </div>
          </Panel>
        )}

        <Alert kind="info">
          <span className="flex gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              This tool identifies the country and format of a number. It cannot — and no public website can — show a person&apos;s live location from a phone number.
            </span>
          </span>
        </Alert>
      </div>

      <Panel title={`${flag(c[0])} ${c[1]}`} className="h-fit">
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <iframe
            title={`Map of ${c[1]}`}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik`}
            className="h-[380px] w-full"
            loading="lazy"
          />
        </div>
        <p className="hint mt-2">Map shows the country only. © OpenStreetMap contributors.</p>
      </Panel>
    </div>
  );
}
