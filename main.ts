import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repository = fileURLToPath(new URL("./", import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
mkdirSync(destination, { recursive: true });
for (const directory of ["app", "screenshots"]) {
  cpSync(join(repository, directory), join(destination, directory), { recursive: true });
}
const competitionLimits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000
};
const dossier = buildDossier(destination, competitionLimits);
writeFileSync(join(destination, "dossier.json"), dossier);
