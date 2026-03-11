export function isValidUrl(url: string): boolean {
  if (url.length === 0) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && !Number.isNaN(value) && value > 0;
}

export function isValidGitHubUsername(username: string): boolean {
  const githubUsernameRegex =
    /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

  return githubUsernameRegex.test(username);
}

export function isValidSearchQuery(query: string): boolean {
  const trimmedQuery = query.trim();
  return trimmedQuery.length >= 1 && trimmedQuery.length <= 256;
}
