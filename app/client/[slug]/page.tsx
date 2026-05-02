import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { RunData } from "@/lib/types";
import { GrantCard, ReviewTable } from "./components";

const DATA_DIR = path.join(process.cwd(), "data");

function loadClientData(slug: string): RunData | null {
  const filePath = path.join(DATA_DIR, "clients", slug, "latest.json");
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as RunData;
  } catch {
    return null;
  }
}

function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function sourceLabel(s: string) {
  const map: Record<string, string> = {
    grants_gov: "Grants.gov",
    nih: "NIH Reporter",
    nsf: "NSF Awards",
    eu_horizon: "EU Horizon",
    india_grants: "India Grants",
  };
  return map[s] || s;
}

export default async function ClientPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = loadClientData(slug);
  if (!data) notFound();

  const { client, run, institution_profile, grants } = data;

  const highPriority = grants.filter((g) => g.relevance_score >= 0.65);
  const worthReviewing = grants.filter((g) => g.relevance_score >= 0.35 && g.relevance_score < 0.65);

  return (
    <div className="min-h-screen">
      {/* Sticky header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-slate-900 truncate">{client.name}</h1>
            <p className="text-xs text-slate-400">Last run {formatDate(run.generated_at)}</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total found", value: run.total_found, color: "text-slate-900" },
            { label: "High priority", value: run.high_priority, color: "text-emerald-600" },
            { label: "Worth reviewing", value: run.worth_reviewing, color: "text-amber-600" },
            { label: "Sources searched", value: run.sources_searched.length, color: "text-blue-600" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Research areas */}
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Research focus</h2>
          <div className="flex flex-wrap gap-2">
            {client.research_areas.map((area) => (
              <span key={area} className="text-sm bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-full shadow-sm">
                {area}
              </span>
            ))}
          </div>
        </div>

        {/* OpenAlex fingerprint */}
        {(institution_profile.concepts.length > 0 || institution_profile.past_funders.length > 0) && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">
              Research fingerprint
              {institution_profile.works_count && (
                <span className="ml-2 text-xs font-normal text-slate-400">
                  {institution_profile.works_count.toLocaleString()} published works · {institution_profile.cited_by_count?.toLocaleString()} citations
                </span>
              )}
            </h2>
            {institution_profile.concepts.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-slate-500 mb-1.5">Top research topics</div>
                <div className="flex flex-wrap gap-1.5">
                  {institution_profile.concepts.map((c) => (
                    <span key={c} className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">{c}</span>
                  ))}
                </div>
              </div>
            )}
            {institution_profile.past_funders.length > 0 && (
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Known past funders</div>
                <div className="flex flex-wrap gap-1.5">
                  {institution_profile.past_funders.map((f) => (
                    <span key={f} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{f}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* High priority grants */}
        {highPriority.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              High Priority
              <span className="text-sm font-normal text-slate-500">({highPriority.length})</span>
            </h2>
            <div className="space-y-4">
              {highPriority.map((grant) => (
                <GrantCard key={grant.id} grant={grant} />
              ))}
            </div>
          </section>
        )}

        {/* Worth reviewing */}
        {worthReviewing.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              Worth Reviewing
              <span className="text-sm font-normal text-slate-500">({worthReviewing.length})</span>
            </h2>
            <ReviewTable grants={worthReviewing} />
          </section>
        )}

        {/* Sources */}
        <div className="border-t border-slate-200 pt-6">
          <p className="text-xs text-slate-400 mb-2">Sources searched</p>
          <div className="flex flex-wrap gap-2">
            {run.sources_searched.map((s) => (
              <span key={s} className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">
                {sourceLabel(s)}
              </span>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
