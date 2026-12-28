#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cdnRoot, frontendRoot } from './content-paths.mjs';
import { loadTsModule } from './load-ts-module.mjs';

const publicEntries = ['questions', 'incidents', 'tradeoff-battles', 'practice', 'data-version.json'];
const bankKinds = ['coding', 'trivia', 'debug'];
const { toQuestionListItem } = loadTsModule(path.join(frontendRoot, 'src/app/core/utils/question-list-item.util.ts'));

/** Angular 21 restricts asset inputs to the workspace. CDN remains the source of truth. */
export async function syncCdnAssets(sourceRoot, destinationRoot) {
  // Validate every source before replacing a previously usable staging directory.
  await Promise.all(publicEntries.map((entry) => fs.access(path.join(sourceRoot, entry))));
  await fs.rm(destinationRoot, { recursive: true, force: true });
  await fs.mkdir(destinationRoot, { recursive: true });
  await Promise.all(publicEntries.map((entry) => fs.cp(
    path.join(sourceRoot, entry), path.join(destinationRoot, entry), { recursive: true },
  )));
  await writeBankParts(path.join(destinationRoot, 'questions'));
}

/**
 * Cuts every bank into the files the browser reads (QuestionService): `<kind>.list.json`, the questions as lists show
 * them, and `<kind>/<id>.json`, one question with its answer, solution and checks. The bank stays beside them for a
 * browser that cannot get one of them and for tabs that were opened before a release.
 */
async function writeBankParts(questionsDir) {
  const techs = (await fs.readdir(questionsDir, { withFileTypes: true })).filter((entry) => entry.isDirectory());
  await Promise.all(techs.flatMap(({ name }) => bankKinds.map(async (kind) => {
    const techDir = path.join(questionsDir, name);
    const source = await fs.readFile(path.join(techDir, `${kind}.json`), 'utf8').catch(() => null);
    if (source === null) return;

    const bank = JSON.parse(source);
    // The app derives the short description from the description again, so it is written once.
    const list = bank.map((question) => ({ ...toQuestionListItem(question), shortDescription: undefined }));
    await fs.writeFile(path.join(techDir, `${kind}.list.json`), JSON.stringify(list));
    await fs.mkdir(path.join(techDir, kind));
    await Promise.all(bank.map((question) => fs.writeFile(
      path.join(techDir, kind, `${question.id}.json`), JSON.stringify(question),
    )));
  })));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await syncCdnAssets(cdnRoot, path.join(frontendRoot, '.angular', 'cdn-assets'));
  console.log('[sync-cdn-assets] staged canonical CDN content within the Angular workspace');
}
