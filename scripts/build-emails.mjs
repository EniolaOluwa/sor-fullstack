import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mjml2html from "mjml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(root, "src/emails/generated");
const outputPath = path.join(outputDir, "participant-notification.ts");
const forumOutputPath = path.join(outputDir, "forum-sign-in.ts");

const templates = [
  {
    source: "src/emails/participant-notification.mjml",
    exportName: "participantNotificationHtml",
  },
  {
    source: "src/emails/invitee-notification.mjml",
    exportName: "inviteeNotificationHtml",
  },
];

const forumTemplates = [
  {
    source: "src/emails/forum-sign-in.mjml",
    exportName: "forumSignInHtml",
  },
];

const header = [
  "// Generated from src/emails/*.mjml by scripts/build-emails.mjs.",
  "// Do not edit directly; run `yarn email:build`.",
  "",
];

async function buildTemplates(list, outputFile) {
  const outputs = [...header];
  for (const template of list) {
    const sourcePath = path.join(root, template.source);
    const source = await readFile(sourcePath, "utf8");
    const result = await mjml2html(source, {
      validationLevel: "strict",
      minify: false,
    });

    const errors = result.errors ?? [];
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(`${template.source}:${error.line}:${error.column} ${error.message}`);
      }
      process.exit(1);
    }

    outputs.push(
      `export const ${template.exportName} = ${JSON.stringify(result.html)} as const;`,
      "",
    );
  }

  await writeFile(outputFile, outputs.join("\n"), "utf8");
  console.log(`Built ${path.relative(root, outputFile)}`);
}

await mkdir(outputDir, { recursive: true });
await buildTemplates(templates, outputPath);
await buildTemplates(forumTemplates, forumOutputPath);
