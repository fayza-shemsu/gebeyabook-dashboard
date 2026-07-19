"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join("");

  function handleDigitChange(index: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }
    const next = [...digits];
    next[index] = clean[clean.length - 1];
    setDigits(next);
    if (index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/verify-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        setError("ኮዱ ልክ አይደለም ወይም ጊዜው አልፎበታል።");
        setLoading(false);
        return;
      }
      const data = await res.json();
      localStorage.setItem("gebeyabook_token", data.token);
      localStorage.setItem("gebeyabook_vendor_name", data.vendor_name || "");
      router.push("/dashboard");
    } catch {
      setError("ግንኙነት ላይ ችግር ተፈጥሯል።");
      setLoading(false);
    }
  }

  const complete = code.length === 6;

  const dust = [
    { top: "18%", left: "12%", size: 5, delay: "0s" },
    { top: "70%", left: "8%", size: 3, delay: "1.5s" },
    { top: "25%", left: "88%", size: 4, delay: "0.8s" },
    { top: "60%", left: "92%", size: 6, delay: "2.2s" },
    { top: "85%", left: "50%", size: 3, delay: "3s" },
    { top: "10%", left: "55%", size: 4, delay: "1s" },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 700px 550px at 50% 42%, rgba(31,46,40,0.07), transparent 70%)" }}
      />

      {dust.map((p, i) => (
        <div
          key={i}
          className="dust-particle absolute rounded-full pointer-events-none"
          style={{
            top: p.top, left: p.left, width: p.size, height: p.size,
            background: "var(--gold)", opacity: 0.35,
            animationDelay: p.delay,
          }}
        />
      ))}

      <div className="w-full max-w-sm relative card-entrance">
        <div className="text-center mb-12">
          <p className="font-amharic text-[11px] uppercase font-semibold" style={{ color: "var(--brick)", letterSpacing: "0.08em" }}>
            ገበያ ደብተር
          </p>
          <h1 className="font-amharic text-3xl mt-2 font-bold" style={{ color: "var(--ink)" }}>
            የድምጽ ደብተር
          </h1>
        </div>

        {/* Hanging price-tag shaped card */}
        <div className="relative" style={{ paddingTop: "22px" }}>
          {/* String */}
          <svg
            width="2" height="26"
            className="absolute left-1/2"
            style={{ top: "-4px", transform: "translateX(-50%)" }}
          >
            <line x1="1" y1="0" x2="1" y2="26" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="1 2" opacity="0.4" />
          </svg>
          {/* Hole */}
          <div
            className="absolute left-1/2 rounded-full z-10"
            style={{
              top: "16px", width: "14px", height: "14px", transform: "translateX(-50%)",
              background: "var(--page-bg)",
              boxShadow: "inset 0 2px 4px rgba(43,33,24,0.3)",
            }}
          />

          <form
            onSubmit={handleLogin}
            className="bg-white relative"
            style={{
              boxShadow: "0 30px 60px -15px rgba(43,33,24,0.3), 0 8px 20px rgba(43,33,24,0.1)",
              clipPath: "polygon(0 0, 88% 0, 100% 14%, 100% 100%, 0 100%)",
              borderRadius: "4px 22px 18px 4px",
            }}
          >
            <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg, var(--gold), var(--brick))" }} />

            <div className="px-8 pt-9 pb-8">
              <p className="font-amharic text-sm mb-7 text-center leading-relaxed" style={{ color: "rgba(43,33,24,0.55)" }}>
                በቴሌግራም ቦት ላይ{" "}
                <span className="font-ledger font-semibold" style={{ color: "var(--ink)" }}>/weblogin</span>{" "}
                ብለው የተላከልዎትን ኮድ ያስገቡ
              </p>

              <div className="flex justify-center gap-2.5 mb-7" onPaste={handlePaste}>
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    value={d}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    maxLength={1}
                    className="font-ledger w-12 h-14 text-center text-2xl font-semibold rounded-xl outline-none border-2 transition-all duration-200 focus:scale-110 focus:shadow-lg"
                    style={{
                      borderColor: d ? "var(--gold)" : "rgba(43,33,24,0.15)",
                      color: "var(--ink)",
                      background: d ? "rgba(217,164,65,0.08)" : "var(--page-bg)",
                      boxShadow: d ? "0 0 0 4px rgba(217,164,65,0.15)" : "none",
                    }}
                  />
                ))}
              </div>

              {error && (
                <p className="font-amharic text-sm mb-5 text-center" style={{ color: "var(--brick)" }}>{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || !complete}
                className="font-amharic w-full rounded-xl py-3.5 font-semibold text-white transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:enabled:-translate-y-0.5 hover:enabled:shadow-xl active:enabled:translate-y-0"
                style={{
                  background: complete ? "var(--chalkboard)" : "rgba(43,33,24,0.3)",
                  boxShadow: complete ? "0 8px 20px rgba(31,46,40,0.3)" : "none",
                }}
              >
                {loading ? "..." : "ግባ"}
              </button>
            </div>
          </form>
        </div>

        <p className="font-amharic text-xs text-center mt-8" style={{ color: "rgba(43,33,24,0.35)" }}>
          በድምጽ የሚሰራ የገበያ ሽያጭ መዝገብ
        </p>
      </div>
    </main>
  );
}
