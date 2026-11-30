import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseGitHubContributionsHtml } from "../src/app/lib/github-contributions.ts";

const USERNAME = "D-MachadoDev";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, "../src/app/data/github-activity.json");

async function main() {
	const response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
		headers: {
			"User-Agent": "davidmachado-portfolio-sync",
			Accept: "text/html",
		},
	});
	if (!response.ok) {
		throw new Error(`GitHub returned ${response.status}`);
	}
	const html = await response.text();
	const snapshot = parseGitHubContributionsHtml(html, USERNAME);
	if (snapshot.weeks.length === 0) {
		throw new Error("Parsed 0 weeks from GitHub contributions response");
	}
	await writeFile(OUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
	console.log(
		`Synced ${snapshot.totalContributions} contributions (${snapshot.weeks.length} weeks) for ${USERNAME} -> ${OUT_PATH}`,
	);
}

main().catch((err) => {
	console.error("Failed to sync GitHub contributions:", err);
	process.exit(1);
});
