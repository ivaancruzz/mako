import * as p from "@clack/prompts";
import pc from "picocolors";
import fs from "fs-extra";
import path from "path";
import { CLOUDFLARE_D1_BLUEPRINT } from "../blueprints/cloudflare-d1.js";

export async function createNewProject(nameArg?: string) {
  p.intro(pc.bgCyan(pc.black(" Mako CMS - New Project ")));

  const project = await p.group(
    {
      name: () =>
        p.text({
          message: "What is your project name?",
          placeholder: nameArg || "my-mako-app",
          initialValue: nameArg,
          validate: (value) => {
            if (!value && !nameArg) return "Project name is required";
          },
        }),
      environment: () =>
        p.select({
          message: "Target Environment",
          options: [
            {
              value: "serverless",
              label: "Serverless (Cloudflare)",
              hint: "Recomendado para escalabilidad",
            },
            { value: "vps", label: "VPS / Node.js", hint: "Coming soon" },
          ],
        }),
      database: ({ results }) => {
        if (results.environment === "serverless") {
          return p.select({
            message: "Database Provider",
            options: [
              {
                value: "d1",
                label: "Cloudflare D1 (Native SQLite)",
                hint: "Perfecto para Workers",
              },
              {
                value: "turso",
                label: "Turso (Universal SQLite)",
                hint: "Coming soon",
              },
            ],
          });
        }
        return p.select({
          message: "Database Provider",
          options: [
            {
              value: "local",
              label: "Local SQLite",
              hint: "Simplificá el deploy",
            },
          ],
        });
      },
    },
    {
      onCancel: () => {
        p.cancel("Operation cancelled.");
        process.exit(0);
      },
    },
  );

  const projectName = project.name as string;
  const targetPath = path.resolve(process.cwd(), projectName);

  if (fs.existsSync(targetPath)) {
    const overwrite = await p.confirm({
      message: `Directory ${projectName} already exists. Overwrite?`,
      initialValue: false,
    });

    if (!overwrite || p.isCancel(overwrite)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }
    await fs.remove(targetPath);
  }

  const s = p.spinner();
  s.start(`Generating ${projectName} using Cloudflare + D1 blueprint...`);

  // Inyectar archivos según el blueprint elegido
  // Por ahora hardcodeado a Cloudflare D1 como pidió el jefe
  const blueprint = CLOUDFLARE_D1_BLUEPRINT;

  await fs.ensureDir(targetPath);

  for (const [filePath, content] of Object.entries(blueprint)) {
    const fullPath = path.join(targetPath, filePath);
    await fs.ensureDir(path.dirname(fullPath));

    let finalContent =
      typeof content === "function" ? content(projectName) : content;
    await fs.writeFile(fullPath, finalContent);
  }

  // Generar manifiesto inicial
  const { MakoScanner } = await import("../utils/scanner.js");
  const scanner = new MakoScanner(targetPath);
  await scanner.scan();

  s.stop(pc.green(`Project ${projectName} created successfully!`));

  p.note(
    `cd ${projectName}
pnpm install
pnpm run dev`,
    "Next steps",
  );

  p.outro(pc.cyan("Happy coding with Mako CMS! 🦈"));
}
