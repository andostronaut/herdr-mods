// The chips' git and folder helpers. tilde() is the shipped Herdr `worktree`
// mod's (Apache License 2.0, LICENSE-herdr.txt beside this file).

// Read-only git that doesn't take locks or wake an fsmonitor.
export const READ = ["--no-optional-locks", "-c", "core.fsmonitor=false"];

export const tilde = (path, userHome) => {
  const [p, h] = [path, userHome ?? ""].map((s) => s.replace(/\\/g, "/"));
  return h && p.startsWith(h) ? `~${p.slice(h.length)}` : path;
};

// The repo's name from its main checkout (or common git dir): a bare repo hidden
// beside its worktrees (<project>/.bare) is named after its project.
export function repoName(main) {
  const parts = main.replace(/\/\.git$/, "").split("/");
  return parts.at(-1) === ".bare" ? parts.at(-2) : parts.at(-1);
}
