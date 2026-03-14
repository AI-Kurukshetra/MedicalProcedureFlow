import { QualityScoreCard } from "@/components/analytics/quality-score-card";
import { ThroughputChart } from "@/components/analytics/throughput-chart";
import { getAnalyticsData } from "@/lib/data";

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();

  return (
    <div className="fade-rise space-y-6">
      <section className="grid gap-4 lg:grid-cols-4">
        {data.throughput.map((item) => (
          <div key={item.label} className="tile-hover rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{item.value}</p>
            <p className="mt-2 text-sm text-emerald-600">{item.change}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Analytics Dashboard</p>
          <h1 className="headline-font mt-2 text-3xl font-bold tracking-tight text-slate-950">Throughput and quality trend</h1>
          <div className="mt-6">
            <ThroughputChart data={data.chart} />
          </div>
        </section>
        <QualityScoreCard score={data.qualityScore} />
      </div>
    </div>
  );
}
