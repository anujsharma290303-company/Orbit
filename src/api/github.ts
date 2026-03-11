import type {
  GitHubContributor,
  GitHubIssue,
  GitHubRepo,
  GitHubUser,
  GitHubUserProfile,
} from "../types/github";
const BASE_URL = "https://api.github.com";
const token = import.meta.env.VITE_GITHUB_TOKEN;
const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
export async function searchRepositories(query: string): Promise<GitHubRepo[]> {
  const response = await fetch(
    `${BASE_URL}/search/repositories?q=${encodeURIComponent(query)}`,
    { headers },
  );
  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }
  const data = await response.json();
  return data.items;
}

export async function getTrendingRepositories(): Promise<GitHubRepo[]> {
  const response = await fetch(
    `${BASE_URL}/search/repositories?q=stars:%3E10000&sort=stars&order=desc&per_page=10`,
    { headers },
  );

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  const data = (await response.json()) as {
    items?: Array<Partial<GitHubRepo>>;
  };

  const fallbackAvatar = "https://avatars.githubusercontent.com/u/0?v=4";
  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .map((item) => ({
      id: typeof item.id === "number" ? item.id : 0,
      name: typeof item.name === "string" ? item.name : "",
      full_name:
        typeof item.full_name === "string"
          ? item.full_name
          : typeof item.name === "string"
            ? item.name
            : "",
      description: typeof item.description === "string" ? item.description : null,
      html_url: typeof item.html_url === "string" ? item.html_url : "",
      stargazers_count:
        typeof item.stargazers_count === "number" ? item.stargazers_count : 0,
      forks_count: typeof item.forks_count === "number" ? item.forks_count : 0,
      language: typeof item.language === "string" ? item.language : null,
      license:
        item.license &&
        typeof item.license.name === "string" &&
        typeof item.license.spdx_id === "string"
          ? { name: item.license.name, spdx_id: item.license.spdx_id }
          : null,
      owner:
        item.owner && typeof item.owner.login === "string"
          ? {
              login: item.owner.login,
              avatar_url:
                typeof item.owner.avatar_url === "string"
                  ? item.owner.avatar_url
                  : fallbackAvatar,
              html_url:
                typeof item.owner.html_url === "string" ? item.owner.html_url : "",
            }
          : {
              login: "unknown",
              avatar_url: fallbackAvatar,
              html_url: "",
            },
      updated_at:
        typeof item.updated_at === "string"
          ? item.updated_at
          : new Date().toISOString(),
      topics: Array.isArray(item.topics)
        ? item.topics.filter((topic): topic is string => typeof topic === "string")
        : [],
      open_issues_count:
        typeof item.open_issues_count === "number" ? item.open_issues_count : 0,
    }))
    .filter((repo) => repo.id > 0 && repo.name.length > 0);
}

export async function searchUsers(query: string): Promise<GitHubUser[]> {
  const response = await fetch(
    `${BASE_URL}/search/users?q=${encodeURIComponent(query)}`,
    { headers },
  );
  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  const data = await response.json();
  return data.items;
}
export async function getRepository(
  owner: string,
  repo: string,
): Promise<GitHubRepo> {
  const response = await fetch(`${BASE_URL}/repos/${owner}/${repo}`, {
    headers,
  });
  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }
  const data = await response.json();
  return data;
}

export async function getRepo(
  owner: string,
  repo: string,
): Promise<GitHubRepo> {
  return getRepository(owner, repo);
}

export async function getReadme(owner: string, repo: string): Promise<string> {
  const response = await fetch(`${BASE_URL}/repos/${owner}/${repo}/readme`, {
    headers: {
      ...headers,
      Accept: "application/vnd.github.raw+json",
    },
  });

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  return response.text();
}

export async function getLanguages(
  owner: string,
  repo: string,
): Promise<Record<string, number>> {
  const response = await fetch(`${BASE_URL}/repos/${owner}/${repo}/languages`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  return response.json();
}

export async function getIssues(
  owner: string,
  repo: string,
): Promise<GitHubIssue[]> {
  const response = await fetch(
    `${BASE_URL}/repos/${owner}/${repo}/issues?state=open&per_page=5`,
    { headers },
  );

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  const data = (await response.json()) as GitHubIssue[];
  return data.filter((issue) => issue && issue.title);
}

export async function getContributors(
  owner: string,
  repo: string,
): Promise<GitHubContributor[]> {
  const response = await fetch(
    `${BASE_URL}/repos/${owner}/${repo}/contributors?per_page=8`,
    { headers },
  );

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  return response.json();
}

export async function getUser(username: string): Promise<GitHubUserProfile> {
  const response = await fetch(`${BASE_URL}/users/${username}`, { headers });

  if (!response.ok) {
    throw new Error(`Github Request Fail: ${response.status}`);
  }

  return response.json();
}
