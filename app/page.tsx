import fs from "fs";
import path from "path";
import Link from "next/link";
import type { IndexData, ClientSummary } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");

function loadIndex(): IndexData | null {
  const indexPath = path.join(DATA_DIR, "index.json");
  if (!fs.existsSync(indexPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(indexPath, "utf8")) as IndexData;
  } catch {
    return null;
  }
}

function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function institutionBadge(type: string) {
  const map: Record<string, string> = {
    university: "bg-blue-100 text-blue-700",
    ngo: "bg-emerald-100 text-emerald-700",
    hospital: "bg-red-100 text-red-700",
    social_enterprise: "bg-purple-100 text-purple-700",
  };
  return map[type] || "bg-slate-100 text-slate-600";
}

function ClientCard({ client }: { client: ClientSummary }) {
  return (
    <Link
      href={`/client/${client.slug}`}
      className="group block rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h2 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
          {client.name}
        </h2>
        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${institutionBadge(client.institution_type)}`}>
          {client.institution_type.replace("_", " ")}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-900">{client.high_priority}</div>
          <div className="text-xs text-slate-500">High priority</div>
        </div>
        <div className="h-8 w-px bg-slate-200" />
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700">{client.worth_reviewing}</div>
          <div className="text-xs text-slate-500">Worth reviewing</div>
        </div>
        {client.expiring_soon > 0 && (
          <>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">{client.expiring_soon}</div>
              <div className="text-xs text-slate-500">Due in 30d</div>
            </div>
          </>
        )}
      </div>

      {client.research_areas.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {client.research_areas.slice(0, 3).map((area) => (
            <span key={area} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {area}
            </span>
          ))}
          {client.research_areas.length > 3 && (
            <span className="text-xs text-slate-400">+{client.research_areas.length - 3} more</span>
          )}
        </div>
      )}

      <div className="text-xs text-slate-400">
        Last run: {formatDate(client.generated_at)}
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const index = loadIndex();

  if (!index) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-3">No data yet</h1>
          <p className="text-slate-600 mb-6">
            Run the sync script to pull client data from the grant-runs repo.
          </p>
          <div className="bg-slate-900 text-slate-100 rounded-lg px-5 py-4 text-sm font-mono text-left">
            <div className="text-slate-400 text-xs mb-2"># from grant-viewer directory</div>
            <div>npm run sync -- --grant-runs-path=../grant-runs</div>
          </div>
        </div>
      </div>
    );
  }

  const { clients } = index;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Grant Intelligence</h1>
            <p className="text-sm text-slate-500">{clients.length} client{clients.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="text-xs text-slate-400">
            Updated {formatDate(index.last_updated)}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {clients.length === 0 ? (
          <div className="text-center py-24 text-slate-500">
            No client branches found in grant-runs repo.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client) => (
              <ClientCard key={client.slug} client={client} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
