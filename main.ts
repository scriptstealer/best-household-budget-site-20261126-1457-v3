// Payday Planner — the hand-in script for this entry (Node 22, stdlib only).
//
// It gathers the finished site — the static files in app/ and the browser
// renders in screenshots/ — into the folder the grader reads, then writes
// dossier.json there with the make.fun library vendored under vendor/.
// That library file is the kit's copy, untouched: the scorer rebuilds the
// dossier with its own copy and the two have to match byte for byte.
//
// The site itself needs no build step: app/index.html opens straight from
// the files in desktop Chrome and on a phone. To look at it while building,
// run `node serve.ts` and open http://localhost:8080.
//
// When grading locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Where this script lives, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy the site first, then its screenshots.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
}

// Then write the dossier the judge reads, under the scorer's caps:
// at most 4 screenshots, each at most 256 KiB; app/ at most 993 files and
// directories and 16 MiB; the dossier text capped at 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
