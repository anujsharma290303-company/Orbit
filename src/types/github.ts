export type GitHubOwner = {
  login: string
  avatar_url: string
  html_url: string
}
 
export type GitHubLicense = {
  name: string
  spdx_id: string
}
 
export type GitHubRepo = {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  forks_count: number
  language: string | null
  license: GitHubLicense | null
  owner: GitHubOwner
  updated_at: string
  topics: string[]
  open_issues_count: number
}
 
export type GitHubUser = {
  id: number
  login: string
  avatar_url: string
  html_url: string
  type: string
}

export type GitHubUserProfile = GitHubUser & {
  location: string | null
  followers: number
}

export type GitHubIssue = {
  id: number
  number: number
  title: string
  html_url: string
  created_at: string
  state: string
}

export type GitHubContributor = {
  id: number
  login: string
  avatar_url: string
  html_url: string
  contributions: number
}
 
export type GitHubSearchRepoResult = {
  total_count: number
  items: GitHubRepo[]
}
 
export type GitHubSearchUserResult = {
  total_count: number
  items: GitHubUser[]
}