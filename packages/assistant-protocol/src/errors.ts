export const ERROR_CODES = [
  "studio_not_connected",
  "studio_disconnected",
  "another_session_connected",
  "rejected_by_user",
  "user_took_over",
  "path_not_allowed",
  "file_not_found",
  "edit_no_match",
  "edit_ambiguous",
  "timeout",
  "protocol_mismatch",
  "invalid_content",
  "git_no_token",
  "git_not_linked",
  "git_conflicts",
  "git_rejected",
  "git_forbidden",
  "git_unavailable",
  "internal",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export interface AssistantError {
  code: ErrorCode;
  message: string;
  /** What the agent should do next; shown to the model, so it is actionable and short. */
  hint: string;
}

export const DEFAULT_HINTS: Record<ErrorCode, string> = {
  studio_not_connected: "Ask the user to open SmartC Studio and click Connect assistant.",
  studio_disconnected: "The Studio tab closed or lost the connection. Ask the user to reconnect, then retry.",
  another_session_connected: "Another agent session holds the relay port. Close that session, or start this one with --port <n> and use the same port in the Studio.",
  rejected_by_user: "The user rejected the connection or the change. Do not retry; ask what they want instead.",
  user_took_over: "The user took over. Re-read the files and ask before writing again.",
  path_not_allowed: "Use an absolute path inside a Studio project, like /my-contract/contract.smart.c. Call list_projects to see valid projects.",
  file_not_found: "Call list_files to see which files exist, then retry with a valid path.",
  edit_no_match: "The text to replace was not found. Re-read the file and copy the exact text, including whitespace.",
  edit_ambiguous: "The text to replace occurs more than once. Include more surrounding lines so it matches exactly once.",
  timeout: "The Studio did not answer in time. Retry once; if it keeps failing, ask the user to check the Studio tab.",
  protocol_mismatch: "The relay and the Studio speak different protocol versions. Run npx @smartc-studio/mcp@latest or reload the Studio tab.",
  invalid_content: "The content was not saved. Fix the listed problems and write the file again.",
  git_no_token: "Ask the user to add or change the GitHub token in the Studio (project Git menu, GitHub token…). Never ask for the token itself.",
  git_not_linked: "This project is not linked to GitHub. Ask the user to link or import it in the Studio.",
  git_conflicts: "Nothing was pulled. Ask the user to pull in the Studio and resolve the listed conflicts, then re-read the files.",
  git_rejected: "GitHub refused the operation; the message says why. If the branch moved, call git_pull first.",
  git_forbidden: "GitHub denied the token access to this repo (HTTP 403); retrying or pulling does not help. The token needs the repository permission Contents: read and write; for an organization repo, the organization must be the token's resource owner and may have to approve it. Ask the user to change the token in the Studio (project Git menu, GitHub token…). Never ask for the token itself.",
  git_unavailable: "GitHub could not be reached or the repo was not found. Retry later or ask the user to check the repo.",
  internal: "An unexpected error occurred in the Studio. Retry once; if it persists, report it to the user.",
};
