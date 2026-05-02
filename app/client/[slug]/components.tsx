"use client";
import { useState } from "react";
import type { Grant } from "@/lib/types";

function Accordion({ label, content, accentColor }: { label: string; content: string; accentColor: string }) {
  const [open, setOpen] = useState(false);
  if (!content?.trim()) return null;
  return (
    <div className={`mt-3 border rounded-lg overflow-hidden ${accentColor}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-left hover:opacity-80 transition-opacity"
      >
        <span>{label}</span>
        <svg
          className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm whitespace-pre-wrap text-slate-700 border-t border-current/10 pt-3">
          {content}
        </div>
      )}
    </div>
  );
}

function deadlinePill(days: number | null) {
  if (days === null) return null;
  if (days < 0) return <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Closed</span>;
  if (days <= 14) return <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">{days}d left</span>;
  if (days <= 30) return <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">{days}d left</span>;
  if (days <= 60) return <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">{days}d left</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{days}d left</span>;
}

function scorePill(score: number) {
  if (score >= 0.80) return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">{Math.round(score * 100)}%</span>;
  if (score >= 0.65) return <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">{Math.round(score * 100)}%</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">{Math.round(score * 100)}%</span>;
}

function categoryBadge(cat: string) {
  const map: Record<string, string> = {
    health: "bg-red-50 text-red-600",
    environment: "bg-emerald-50 text-emerald-600",
    technology: "bg-blue-50 text-blue-600",
    education: "bg-indigo-50 text-indigo-600",
    development: "bg-orange-50 text-orange-600",
  };
  const cls = map[cat] || "bg-slate-100 text-slate-500";
  return <span className={`text-xs px-2 py-0.5 rounded-full ${cls}`}>{cat}</span>;
}

export function GrantCard({ grant }: { grant: Grant }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-start gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug mb-1">{grant.title}</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">{grant.agency}</span>
            {grant.category && categoryBadge(grant.category)}
            {scorePill(grant.relevance_score)}
            {deadlinePill(grant.days_until_deadline)}
          </div>
        </div>
        <a
          href={grant.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-700 transition-colors"
        >
          Apply →
        </a>
      </div>

      {grant.funding_amount && (
        <div className="text-xs text-slate-500 mb-2">
          <span className="font-medium text-slate-700">Funding:</span> {grant.funding_amount}
        </div>
      )}

      {grant.deadline && (
        <div className="text-xs text-slate-500 mb-3">
          <span className="font-medium text-slate-700">Deadline:</span> {grant.deadline}
        </div>
      )}

      {grant.brief && (
        <p className="text-sm text-slate-700 leading-relaxed mb-1">{grant.brief}</p>
      )}

      <Accordion
        label="Funder Intelligence"
        content={grant.funder_intel}
        accentColor="border-blue-200 bg-blue-50 text-blue-800"
      />
      <Accordion
        label="How to Win This Grant"
        content={grant.strategy_memo}
        accentColor="border-indigo-200 bg-indigo-50 text-indigo-800"
      />
    </div>
  );
}

export function ReviewTable({ grants }: { grants: Grant[] }) {
  if (grants.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="text-left px-4 py-3 font-medium text-slate-600">Grant</th>
            <th className="text-left px-4 py-3 font-medium text-slate-600 hidden sm:table-cell">Agency</th>
            <th className="text-left px-4 py-3 font-medium text-slate-600">Deadline</th>
            <th className="text-left px-4 py-3 font-medium text-slate-600">Score</th>
          </tr>
        </thead>
        <tbody>
          {grants.map((g) => (
            <tr key={g.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
              <td className="px-4 py-3">
                <a href={g.url} target="_blank" rel="noopener noreferrer"
                  className="text-blue-600 hover:underline font-medium leading-snug line-clamp-2">
                  {g.title}
                </a>
              </td>
              <td className="px-4 py-3 text-slate-500 hidden sm:table-cell whitespace-nowrap">{g.agency}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {deadlinePill(g.days_until_deadline) ?? <span className="text-slate-400 text-xs">—</span>}
              </td>
              <td className="px-4 py-3">{scorePill(g.relevance_score)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
