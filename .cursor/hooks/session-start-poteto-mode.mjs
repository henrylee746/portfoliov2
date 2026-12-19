#!/usr/bin/env node
/**
 * sessionStart hook: tell the agent to read and follow poteto-mode.
 *
 * poteto-mode is marked disable-model-invocation, so agents will not load it
 * unless a slash command or an instruction like this one points at the file.
 * This hook locates the installed skill and returns additional_context that
 * names the absolute path and requires a full read before any work.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SKILL_SUFFIX = join("skills", "poteto-mode", "SKILL.md");
const MAX_WALK_DEPTH = 8;

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function pluginVersion(skillPath) {
  let dir = dirname(skillPath);
  for (let i = 0; i < 6; i += 1) {
    for (const rel of [join(".cursor-plugin", "plugin.json"), "plugin.json"]) {
      const candidate = join(dir, rel);
      if (!existsSync(candidate)) continue;
      try {
        const parsed = JSON.parse(readFileSync(candidate, "utf8"));
        if (typeof parsed.version === "string" && parsed.version.length > 0) {
          return parsed.version;
        }
      } catch {
        // Ignore unreadable plugin metadata and keep walking.
      }
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return "0.0.0";
}

function compareVersions(a, b) {
  const pa = a.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const pb = b.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da - db;
  }
  return 0;
}

function collectSkillFiles(root, depth, found) {
  if (depth > MAX_WALK_DEPTH || !existsSync(root)) return;
  let entries;
  try {
    entries = readdirSync(root, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(root, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      collectSkillFiles(full, depth + 1, found);
      continue;
    }
    if (entry.isFile() && full.endsWith(SKILL_SUFFIX)) {
      found.push(full);
    }
  }
}

function existingFile(path) {
  try {
    return statSync(path).isFile() ? path : null;
  } catch {
    return null;
  }
}

function findPotetoModeSkill() {
  const projectDir = process.env.CURSOR_PROJECT_DIR || process.cwd();
  const home = homedir();
  const direct = [
    join(projectDir, ".cursor", "skills", "poteto-mode", "SKILL.md"),
    join(home, ".cursor", "skills", "poteto-mode", "SKILL.md"),
    join(home, ".agents", "skills", "poteto-mode", "SKILL.md"),
  ]
    .map(existingFile)
    .filter(Boolean);

  const pluginMatches = [];
  collectSkillFiles(join(home, ".cursor", "plugins"), 0, pluginMatches);
  collectSkillFiles(join(home, ".claude", "plugins"), 0, pluginMatches);

  const rankedPlugins = [...new Set(pluginMatches)].sort((a, b) => {
    const byVersion = compareVersions(pluginVersion(b), pluginVersion(a));
    if (byVersion !== 0) return byVersion;
    return a.localeCompare(b);
  });

  const ordered = [...direct, ...rankedPlugins];
  return ordered[0] ? resolve(ordered[0]) : null;
}

function additionalContext(skillPath) {
  if (!skillPath) {
    return [
      "This session is configured to use the poteto-mode skill, but the skill file was not found.",
      "Search ~/.cursor/plugins for a file whose path ends in skills/poteto-mode/SKILL.md.",
      "If more than one file matches, use the copy whose plugin.json has the highest version.",
      "If the skill is missing, stop and say that pstack / poteto-mode is not installed.",
    ].join(" ");
  }

  const skillDir = dirname(skillPath);
  const workerPath = join(skillDir, "worker.md");
  return [
    "This session uses poteto-mode. Do not wait for the user to type /poteto-mode.",
    `Before any other work, read this file in full, including its Principles index: ${skillPath}`,
    "The skill catalog may hide poteto-mode because it is marked disable-model-invocation. A missing catalog entry does not mean the skill is absent. Read the path above.",
    "Follow that skill for the rest of the session: restate the goal, match a playbook, copy its steps into the todo list, apply principles whose leaf skills you read, and route to the other pstack skills the playbook names.",
    `If you start another agent, the first line of its kickoff is: Read ${workerPath} before anything else.`,
  ].join(" ");
}

readStdin();
const skillPath = findPotetoModeSkill();
process.stdout.write(
  `${JSON.stringify({ additional_context: additionalContext(skillPath) })}\n`,
);
