export interface TopResearcher {
  name: string;
  concept: string;
}

export interface Grant {
  id: string;
  title: string;
  agency: string;
  description: string;
  deadline: string | null;
  funding_amount: string | null;
  eligibility: string | null;
  url: string;
  source: string;
  relevance_score: number;
  category: string;
  days_until_deadline: number | null;
  brief: string;
  funder_intel: string;
  strategy_memo: string;
}

export interface RunData {
  client: {
    name: string;
    institution_type: string;
    research_areas: string[];
    focus_geographies: string[];
    keywords: string[];
  };
  run: {
    generated_at: string;
    sources_searched: string[];
    total_found: number;
    high_priority: number;
    worth_reviewing: number;
  };
  institution_profile: {
    display_name: string;
    works_count: number | null;
    cited_by_count: number | null;
    concepts: string[];
    past_funders: string[];
    top_researchers: TopResearcher[];
  };
  grants: Grant[];
}

export interface ClientSummary {
  slug: string;
  name: string;
  institution_type: string;
  research_areas: string[];
  generated_at: string;
  total_found: number;
  high_priority: number;
  worth_reviewing: number;
  expiring_soon: number;
  sources_searched: string[];
}

export interface IndexData {
  clients: ClientSummary[];
  last_updated: string;
}
