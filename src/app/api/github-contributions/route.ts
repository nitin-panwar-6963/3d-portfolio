import { NextResponse } from "next/server";

export const revalidate = 3600;

type Day = { date: string; contributionCount: number; level: number };

class ApiError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

const QUERY = `query($login: String!, $from: DateTime, $to: DateTime) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const options = () => ({ next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });

async function fromGraphQL(login: string, year: number | null, token: string) {
  const res = await fetch("https://api.github.com/graphql", {
    ...options(),
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        login,
        from: year ? `${year}-01-01T00:00:00Z` : null,
        to: year ? `${year}-12-31T23:59:59Z` : null,
      },
    }),
  });
  if (res.status === 401) throw new ApiError("GitHub rejected GITHUB_TOKEN. Check that it is valid and not expired.");
  if (!res.ok) throw new ApiError(`GitHub GraphQL returned ${res.status}.`);

  const json = await res.json();
  if (json.errors?.length) {
    const missing = json.errors[0].type === "NOT_FOUND";
    throw new ApiError(json.errors[0].message, missing ? 404 : 502);
  }
  const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new ApiError("GitHub returned no contribution calendar.");

  return {
    total: calendar.totalContributions as number,
    weeks: calendar.weeks.map((w: { contributionDays: any[] }) =>
      w.contributionDays.map((d) => ({
        date: d.date,
        contributionCount: d.contributionCount,
        level: Math.max(0, LEVELS.indexOf(d.contributionLevel)),
      }))
    ) as Day[][],
  };
}

// No token: read the public calendar that github.com renders on profile pages.
// It is HTML, not a supported API, so fail loudly if the markup changes.
async function fromPublicPage(login: string, year: number | null) {
  const range = year ? `?from=${year}-01-01&to=${year}-12-31` : "";
  const res = await fetch(`https://github.com/users/${login}/contributions${range}`, {
    ...options(),
    headers: { "X-Requested-With": "XMLHttpRequest", "Accept-Language": "en-US" },
  });
  if (res.status === 404) throw new ApiError(`GitHub user "${login}" was not found.`, 404);
  if (!res.ok) throw new ApiError(`GitHub returned ${res.status} for the public calendar.`);
  const html = await res.text();

  const counts = new Map<string, number>();
  for (const [, id, text] of Array.from(html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g))) {
    const match = text.trim().match(/^(No|[\d,]+) contributions?\b/);
    if (match) counts.set(id, match[1] === "No" ? 0 : Number(match[1].replace(/,/g, "")));
  }

  const days: Day[] = (html.match(/<td[^>]*\bdata-date="[^>]*>/g) ?? []).map((tag) => {
    const attr = (name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
    const count = counts.get(attr("id") ?? "");
    if (count === undefined) throw new ApiError("Could not read GitHub's public calendar. Set GITHUB_TOKEN.");
    return { date: attr("data-date")!, contributionCount: count, level: Number(attr("data-level")) };
  });
  if (!days.length) throw new ApiError("Could not read GitHub's public calendar. Set GITHUB_TOKEN.");

  days.sort((a, b) => a.date.localeCompare(b.date));
  const weeks: Day[][] = [];
  for (const day of days) {
    if (!weeks.length || new Date(day.date).getUTCDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  }
  return { total: days.reduce((sum, d) => sum + d.contributionCount, 0), weeks };
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const username =
    params.get("username") ||
    process.env.GITHUB_USERNAME ||
    process.env.NEXT_PUBLIC_GITHUB_USERNAME ||
    "nitin-panwar-6963";
  const rawYear = params.get("year");
  const year = rawYear ? Number(rawYear) : null;

  try {
    if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(username)) throw new ApiError("Invalid username.", 400);
    if (year !== null && (!Number.isInteger(year) || year < 2008 || year > new Date().getUTCFullYear()))
      throw new ApiError("Invalid year.", 400);

    const token = process.env.GITHUB_TOKEN;
    const data = token ? await fromGraphQL(username, year, token) : await fromPublicPage(username, year);

    return NextResponse.json(
      { username, year, authenticated: Boolean(token), ...data },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600" } }
    );
  } catch (error) {
    console.error("github-contributions:", error);
    const known = error instanceof ApiError;
    return NextResponse.json(
      { error: known ? error.message : "Could not reach GitHub." },
      { status: known ? error.status : 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}

