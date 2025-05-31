import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface CommitInfo {
  hash: string;
  type: string;
  scope?: string;
  subject: string;
  breaking?: boolean;
  body?: string;
  date: string;
  author: string;
}

interface GroupedCommits {
  [key: string]: CommitInfo[];
}

const CHANGELOG_PATH = join(__dirname, "..", "CHANGELOG.md");

// Type mappings for changelog sections
const TYPE_MAPPINGS: Record<string, string> = {
  feat: "Features",
  fix: "Bug Fixes",
  docs: "Documentation",
  style: "Styles",
  refactor: "Code Refactoring",
  perf: "Performance Improvements",
  test: "Tests",
  build: "Build System",
  ci: "Continuous Integration",
  chore: "Chores",
  revert: "Reverts",
};

/**
 * Retrieve all commits from Git history
 * Uses a unique delimiter to avoid conflicts with commit messages
 */
function getAllCommits(): string[] {
  try {
    // Use a unique delimiter that won't appear in commit messages
    const delimiter = "|||COMMIT_DELIMITER|||";
    const format = `%H${delimiter}%an${delimiter}%aI${delimiter}%s${delimiter}%b`;

    // Get raw git log output
    const gitLogOutput = execSync(`git log --format="${format}"`, { maxBuffer: 10 * 1024 * 1024 })
      .toString()
      .trim();

    if (!gitLogOutput) {
      console.warn("No commits found in Git history");
      return [];
    }

    // Split by newlines first, then process each commit
    const rawCommits = gitLogOutput.split("\n").filter((line) => line.trim() !== "");

    console.log(`Found ${rawCommits.length} raw commit entries`);

    return rawCommits;
  } catch (error) {
    console.error("Error getting commits:", error);
    return [];
  }
}

/**
 * Parse a single commit line into structured data
 * Handles both conventional and non-conventional commit formats
 */
function parseCommit(commitLine: string): CommitInfo | null {
  try {
    const delimiter = "|||COMMIT_DELIMITER|||";
    const parts = commitLine.split(delimiter);

    // Validate we have all required parts
    if (parts.length < 4) {
      console.warn(`Skipping malformed commit line (not enough parts): ${commitLine.substring(0, 50)}...`);
      return null;
    }

    const [hash, author, dateStr, subject, ...bodyParts] = parts;
    const body = bodyParts.join(" ").trim();

    // Validate required fields
    if (!hash || !subject || !dateStr) {
      console.warn(`Skipping commit with missing required fields`);
      return null;
    }

    // Extract date safely
    const commitDate = dateStr ? dateStr.split("T")[0] : new Date().toISOString().split("T")[0];

    // Try to parse as conventional commit
    const conventionalRegex = /^(\w+)(?:\(([^)]+)\))?\s*:\s*(.+)$/;
    const conventionalMatch = subject.match(conventionalRegex);

    if (conventionalMatch) {
      // It's a conventional commit
      const [, commitType, commitScope, commitSubject] = conventionalMatch;
      const isBreaking = body.includes("BREAKING CHANGE:") || subject.includes("!");

      return {
        hash: hash.substring(0, 7),
        type: commitType.toLowerCase(),
        scope: commitScope,
        subject: commitSubject.trim(),
        breaking: isBreaking,
        date: commitDate,
        author: author || "Unknown",
        body,
      };
    }

    // Not a conventional commit - try to infer type
    const inferredType = inferCommitType(subject);

    return {
      hash: hash.substring(0, 7),
      type: inferredType,
      subject: subject.trim(),
      date: commitDate,
      author: author || "Unknown",
      body,
    };
  } catch (error) {
    console.error(`Error parsing commit: ${error}`);
    console.error(`Problematic line: ${commitLine.substring(0, 100)}...`);
    return null;
  }
}

/**
 * Infer commit type from commit message for non-conventional commits
 */
function inferCommitType(subject: string): string {
  const lowerSubject = subject.toLowerCase();

  // Check for common patterns
  const typePatterns = [
    { pattern: /^(initial|init|scaffold|setup)/, type: "chore" },
    { pattern: /(fix|fixed|fixes|bugfix|hotfix)/, type: "fix" },
    { pattern: /(feat|feature|add|added|implement)/, type: "feat" },
    { pattern: /(doc|docs|documentation)/, type: "docs" },
    { pattern: /(style|format|formatting)/, type: "style" },
    { pattern: /(refactor|restructure|reorganize)/, type: "refactor" },
    { pattern: /(test|tests|testing|spec)/, type: "test" },
    { pattern: /(build|ci|deploy|deployment)/, type: "build" },
    { pattern: /(chore|config|configuration)/, type: "chore" },
  ];

  for (const { pattern, type } of typePatterns) {
    if (pattern.test(lowerSubject)) {
      return type;
    }
  }

  // Default to chore if no pattern matches
  return "chore";
}

/**
 * Group commits by version (currently all go to Unreleased)
 */
function groupCommitsByVersion(commits: CommitInfo[]): Map<string, CommitInfo[]> {
  const groups = new Map<string, CommitInfo[]>();

  // In a real implementation, you would parse git tags here
  // For now, all commits go to "Unreleased"
  groups.set("Unreleased", commits);

  return groups;
}

/**
 * Group commits by their type for organized display
 */
function groupCommitsByType(commits: CommitInfo[]): GroupedCommits {
  const groups: GroupedCommits = {};

  commits.forEach((commit) => {
    const section = TYPE_MAPPINGS[commit.type] || "Other Changes";
    if (!groups[section]) {
      groups[section] = [];
    }
    groups[section].push(commit);
  });

  return groups;
}

/**
 * Generate changelog content for a specific version
 */
function generateVersionContent(version: string, commits: CommitInfo[]): string {
  const typeGroups = groupCommitsByType(commits);
  const currentDate = new Date().toISOString().split("T")[0];

  let content = `## [${version}] - ${currentDate}\n\n`;

  // Add statistics summary
  content += `### 📊 Summary\n`;
  content += `- Total commits: ${commits.length}\n`;
  content += `- Contributors: ${new Set(commits.map((c) => c.author)).size}\n\n`;

  // Check for breaking changes
  const breakingChanges = commits.filter((c) => c.breaking);
  if (breakingChanges.length > 0) {
    content += "### ⚠️ BREAKING CHANGES\n\n";
    breakingChanges.forEach((commit) => {
      const breakingBody = commit.body?.split("BREAKING CHANGE:")[1]?.trim() || commit.subject;
      content += `- ${commit.scope ? `**${commit.scope}**: ` : ""}${breakingBody}\n`;
    });
    content += "\n";
  }

  // Add grouped commits by type
  const orderedSections = [
    "Features",
    "Bug Fixes",
    "Documentation",
    "Performance Improvements",
    "Code Refactoring",
    "Tests",
    "Build System",
    "Continuous Integration",
    "Chores",
    "Other Changes",
  ];

  orderedSections.forEach((section) => {
    const sectionCommits = typeGroups[section];
    if (!sectionCommits || sectionCommits.length === 0) return;

    content += `### ${section}\n\n`;

    sectionCommits.forEach((commit) => {
      const scope = commit.scope ? `**${commit.scope}**: ` : "";
      content += `- ${scope}${commit.subject} ([${commit.hash}])\n`;
    });

    content += "\n";
  });

  return content;
}

/**
 * Generate the complete changelog from Git history
 */
function generateChangelog(): string {
  console.log("📝 Analyzing Git history...");

  const rawCommits = getAllCommits();

  if (rawCommits.length === 0) {
    throw new Error("No commits found in repository");
  }

  // Parse all commits
  const parsedCommits: CommitInfo[] = [];
  let skippedCount = 0;

  rawCommits.forEach((commitLine, index) => {
    const parsed = parseCommit(commitLine);
    if (parsed) {
      parsedCommits.push(parsed);
    } else {
      skippedCount++;
    }

    // Progress indicator for large repos
    if ((index + 1) % 100 === 0) {
      console.log(`Processed ${index + 1}/${rawCommits.length} commits...`);
    }
  });

  console.log(`✅ Successfully parsed ${parsedCommits.length} commits`);
  if (skippedCount > 0) {
    console.log(`⚠️  Skipped ${skippedCount} non-parseable commits`);
  }

  // Generate changelog header
  let changelog = `# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

`;

  // Group commits by version and generate content
  const versionGroups = groupCommitsByVersion(parsedCommits);

  versionGroups.forEach((versionCommits, version) => {
    if (versionCommits.length > 0) {
      changelog += generateVersionContent(version, versionCommits);
    }
  });

  // Add version links
  changelog += `\n[Unreleased]: https://github.com/yourusername/hotel-booking-platform/compare/main...HEAD\n`;

  return changelog;
}

/**
 * Main execution function
 */
function main(): void {
  try {
    // Check if we're in a git repository
    try {
      execSync("git rev-parse --git-dir", { stdio: "ignore" });
    } catch {
      console.error("❌ Not in a Git repository!");
      process.exit(1);
    }

    // Generate the changelog
    const changelog = generateChangelog();

    // Backup existing changelog if it exists
    try {
      const existing = readFileSync(CHANGELOG_PATH, "utf-8");
      const backupPath = `${CHANGELOG_PATH}.backup-${Date.now()}`;
      writeFileSync(backupPath, existing);
      console.log(`✅ Backed up existing CHANGELOG.md to ${backupPath}`);
    } catch {
      console.log("📄 No existing CHANGELOG.md found, creating new one");
    }

    // Write the new changelog
    writeFileSync(CHANGELOG_PATH, changelog);
    console.log("✅ CHANGELOG.md updated successfully!");

    // Display helpful next steps
    console.log("\n📋 Next steps:");
    console.log("1. Review the generated CHANGELOG.md");
    console.log("2. Manually adjust any commit descriptions if needed");
    console.log("3. Consider creating version tags for major milestones");
    console.log("4. Use 'npm run release' for future version management");
  } catch (error) {
    console.error("❌ Error generating changelog:", error);
    process.exit(1);
  }
}

// Execute the script
main();
