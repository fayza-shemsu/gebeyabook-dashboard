"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import WeekChart from "./WeekChart";

type Transaction = {
  id: number;
  type: string;
  item: string | null;
  amount: number;
  customer_name: string | null;
  note: string | null;
  created_at: string;
};

const typeColor = (t: string) =>
  t === "sale" ? "var(--gold)" : t === "debt" ? "var(--teal)" : "var(--brick)";

const typeLabel = (t: string) =>
  t === "sale" ? "ሽያጭ" : t === "debt" ? "ዱቤ" : "ወጪ";

function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    let frame: number;
    function step(ts: number) {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [vendorName, setVendorName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("gebeyabook_token");
    const name = localStorage.getItem("gebeyabook_vendor_name");
    if (!token) {
      router.push("/");
      return;
    }
    setVendorName(name || "");

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/today`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("unauthorized");
        return res.json();
      })
      .then((data) => {
        setTransactions(data.transactions);
        setLoading(false);
      })
      .catch(() => {
        setError("ክፍለ ጊዜው አልቋል፣ እባክዎ እንደገና ይግቡ።");
        setLoading(false);
      });
  }, [router]);

  const totalSales = transactions.filter((t) => t.type === "sale").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const netProfit = totalSales - totalExpenses;
  const animatedNet = useCountUp(netProfit);

  function logout() {
    localStorage.removeItem("gebeyabook_token");
    localStorage.removeItem("gebeyabook_vendor_name");
    router.push("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="font-amharic" style={{ color: "rgba(43,33,24,0.5)" }}>በመጫን ላይ...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-10 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 800px 500px at 50% 0%, rgba(31,46,40,0.05), transparent 70%)" }}
      />

      <div className="max-w-xl mx-auto relative card-entrance">
        <div className="flex justify-between items-center mb-8">
          <div>
            <p className="font-amharic text-[11px] uppercase font-semibold" style={{ color: "var(--brick)", letterSpacing: "0.06em" }}>
              ገበያ ደብተር
            </p>
            <h1 className="font-amharic text-xl font-bold mt-0.5">{vendorName}</h1>
          </div>
          <button onClick={logout} className="font-amharic text-sm underline" style={{ color: "rgba(43,33,24,0.5)" }}>
            ውጣ
          </button>
        </div>

        {error && <p className="font-amharic text-sm mb-4" style={{ color: "var(--brick)" }}>{error}</p>}

        <div className="chalkboard-card px-8 py-8 mb-7">
          <p className="font-amharic text-xs uppercase mb-2" style={{ color: "rgba(244,241,230,0.5)", letterSpacing: "0.06em" }}>
            የዛሬ ተጣራ ትርፍ
          </p>
          <p className="font-chalk text-6xl" style={{ color: "var(--chalk)" }}>
            {animatedNet} <span className="text-3xl">ብር</span>
          </p>
          <svg width="120" height="8" className="mt-3" style={{ opacity: 0.4 }}>
            <path d="M2 5 Q 30 1, 60 4 T 118 3" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div
            className="bg-white px-5 py-4 relative"
            style={{
              clipPath: "polygon(0 0, 85% 0, 100% 30%, 100% 100%, 0 100%)",
              borderRadius: "3px 14px 12px 3px",
              boxShadow: "0 10px 25px -8px rgba(43,33,24,0.2)",
              transform: "rotate(-0.5deg)",
            }}
          >
            <p className="font-amharic text-xs uppercase mb-1" style={{ color: "rgba(43,33,24,0.45)", letterSpacing: "0.04em" }}>
              ሽያጭ
            </p>
            <p className="font-ledger text-2xl font-bold" style={{ color: "var(--gold)" }}>
              {totalSales} <span className="text-sm font-medium">ብር</span>
            </p>
          </div>
          <div
            className="bg-white px-5 py-4 relative"
            style={{
              clipPath: "polygon(0 0, 85% 0, 100% 30%, 100% 100%, 0 100%)",
              borderRadius: "3px 14px 12px 3px",
              boxShadow: "0 10px 25px -8px rgba(43,33,24,0.2)",
              transform: "rotate(0.5deg)",
            }}
          >
            <p className="font-amharic text-xs uppercase mb-1" style={{ color: "rgba(43,33,24,0.45)", letterSpacing: "0.04em" }}>
              ወጪ
            </p>
            <p className="font-ledger text-2xl font-bold" style={{ color: "var(--brick)" }}>
              {totalExpenses} <span className="text-sm font-medium">ብር</span>
            </p>
          </div>
        </div>

        <div className="mb-8">
          <p className="font-amharic text-xs uppercase mb-3" style={{ color: "rgba(43,33,24,0.45)", letterSpacing: "0.06em" }}>
            የ7 ቀን አዝማሚያ
          </p>
          <WeekChart />
        </div>

        <div>
          <p className="font-amharic text-xs uppercase mb-3" style={{ color: "rgba(43,33,24,0.45)", letterSpacing: "0.06em" }}>
            የዛሬ ግብይቶች
          </p>
          <div
            className="bg-white overflow-hidden"
            style={{
              borderRadius: "10px",
              boxShadow: "0 10px 30px -10px rgba(43,33,24,0.2)",
              backgroundImage: "radial-gradient(circle, rgba(43,33,24,0.08) 1.5px, transparent 1.5px)",
              backgroundSize: "10px 1px",
              backgroundPosition: "top",
              backgroundRepeat: "repeat-x",
            }}
          >
            {transactions.length === 0 && (
              <p className="font-amharic p-8 text-center" style={{ color: "rgba(43,33,24,0.35)" }}>
                ዛሬ ምንም ግብይት የለም
              </p>
            )}
            {transactions.map((t, i) => (
              <div
                key={t.id}
                className="flex justify-between items-center px-5 py-4 transition-colors hover:bg-black/[0.015]"
                style={{ borderTop: i === 0 ? "none" : "1px dashed rgba(43,33,24,0.1)" }}
              >
                <div>
                  <p className="font-amharic font-medium text-sm">
                    {t.item || t.customer_name || "—"}
                    {t.note && (
                      <span className="font-ledger text-xs ml-2" style={{ color: "rgba(43,33,24,0.35)" }}>
                        {t.note}
                      </span>
                    )}
                  </p>
                  <p className="font-amharic text-xs mt-0.5 font-medium" style={{ color: typeColor(t.type) }}>
                    {typeLabel(t.type)}
                  </p>
                </div>
                <p className="font-ledger font-bold" style={{ color: typeColor(t.type) }}>
                  {t.amount} ብር
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
