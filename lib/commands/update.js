import { existsSync, readFileSync, writeFileSync, appendFileSync, rmSync } from 'fs';
import { join, resolve } from 'path';
import { checkExistingInstallation, reportInvalidState } from '../installer/validator.js';
import { renderLegacyEditPolicyParagraph } from '../installer/policy.js';
import { readManifest, reportInvalidManifest, untrackedSkillFiles, saveManifest, buildManifest, fileStatus } from '../installer/manifest.js';
import { Writer } from '../installer/writer.js';
import { ENGINES } from '../installer/detector.js';
import { listAllAgents } from '../installer/prompts.js';
import { renderImpeccableNotice, IMPECCABLE_AGENT_ID } from '../installer/bundled.js';
import { applyOrangeTheme, ORANGE_PREFIX } from '../installer/orange-prompts.js';
import { readJsonSafe } from '../utils/json-safe.js';

export function mergeManifestAfterUpdate({ intact = [], modified = [], manifest = {}, newManifest = {} } = {}) {
  const intactEntries = Object.fromEntries(intact.map(r => [r, manifest[r]]));
  const modifiedEntries = Object.fromEntries(modified.map(r => [r, manifest[r]]));
  return { ...intactEntries, ...modifiedEntries, ...newManifest };
}

export function isPathUnder(relPath, relDir) {
  const file = String(relPath).replace(/\\/g, '/');
  const dir = String(relDir).replace(/\\/g, '/').replace(/\/+$/, '');
  return file === dir || file.startsWith(dir + '/');
}

export function getLocalPackageVersion() {
  try {
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    return pkg.version ?? null;
  } catch {
    return null;
  }
}

// Registra o resultado do update em .reversa/version e state.json: a versão é a
// do pacote local, que é quem copiou os arquivos. A anunciada pelo registry não
// entra aqui, porque pode estar à frente do pacote em execução (npx em cache) ou
// faltar (modo offline). Sem versão válida, só a lista de agentes é atualizada.
export function writeUpdatedVersion(projectRoot, { packageVersion, allAgents, intact = [], manifestPaths = [] }) {
  const statePath = join(projectRoot, '.reversa', 'state.json');
  const state = readJsonSafe(statePath);
  state.agents = allAgents;
  if (packageVersion) {
    writeFileSync(join(projectRoot, '.reversa', 'version'), packageVersion, 'utf8');
    state.version = packageVersion;
    const fields = [
      ['.reversa/config.toml', /^(\s*version\s*=\s*")[^"]+"/m, '"'],
      ['.reversa/_config/manifest.yaml', /^(  version: )[^\r\n]+/m, ''],
      ['.reversa/setup.json', /("reversa-version"\s*:\s*")[^"]+"/, '"'],
    ];
    for (const [path, pattern, suffix] of fields) {
      const tracked = intact.find(entry => entry.replaceAll('\\', '/') === path);
      if (!tracked) continue;
      const file = join(projectRoot, tracked);
      const content = readFileSync(file, 'utf8');
      const next = content.replace(pattern, (_, prefix) => prefix + packageVersion + suffix);
      if (next !== content) {
        writeFileSync(file, next, 'utf8');
        manifestPaths.push(tracked);
      }
    }
  }
  writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf8');
}

const FORK_LATEST_VERSION_URL = 'https://raw.githubusercontent.com/marcello-morsello/reversa/main/package.json';

export async function fetchLatestVersion() {
  try {
    const res = await fetch(FORK_LATEST_VERSION_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = await res.json();
    return data.version ?? null;
  } catch {
    return null;
  }
}

// Destinos únicos de skill (agente × pasta). Várias engines compartilham
// .agents/skills (como skillsDir ou universalSkillsDir): cada destino deve ser
// apagado e recopiado uma única vez, não uma vez por engine.
export function planSkillTargets(agents, engines) {
  const seen = new Set();
  const targets = [];
  for (const agent of agents) {
    for (const engine of engines) {
      for (const skillsDir of [engine.skillsDir, engine.universalSkillsDir]) {
        if (!skillsDir) continue;
        const relDir = join(skillsDir, agent).replace(/\\/g, '/');
        if (seen.has(relDir)) continue;
        seen.add(relDir);
        targets.push({ agent, skillsDir, relDir });
      }
    }
  }
  return targets;
}

// Uma engine por entry file: AGENTS.md é compartilhado por Codex, Antigravity,
// Opencode e Hermes e deve ser atualizado uma única vez.
export function uniqueEntryFileEngines(engines) {
  const seen = new Set();
  return engines.filter((engine) => {
    if (!engine.entryFile || seen.has(engine.entryFile)) return false;
    seen.add(engine.entryFile);
    return true;
  });
}

export default async function update(args) {
  const { default: chalk } = await import('chalk');
  const { default: ora } = await import('ora');
  const { default: semver } = await import('semver');

  const projectRoot = resolve(process.cwd());

  console.log(chalk.bold('\n  Reversa: Update\n'));

  const existing = checkExistingInstallation(projectRoot);
  if (existing.invalid) return reportInvalidState(existing, chalk);
  if (!existing.installed) {
    console.log(chalk.yellow('  Reversa is not installed in this directory.'));
    console.log('  Run ' + chalk.bold('npx github:marcello-morsello/reversa install') + ' to install.\n');
    return;
  }

  const installedVersion = existing.version;
  const packageVersion = getLocalPackageVersion();

  // Validate installed version before comparing
  if (!semver.valid(installedVersion)) {
    console.log(chalk.yellow(`  Invalid installed version: "${installedVersion}". Run npx github:marcello-morsello/reversa install to fix it.\n`));
    return;
  }

  if (packageVersion && semver.valid(packageVersion) && semver.lt(packageVersion, installedVersion)) {
    console.error(chalk.red(`  Package v${packageVersion} is older than installed v${installedVersion}. Run npx github:marcello-morsello/reversa update.`));
    process.exitCode = 1;
    return;
  }

  // Check version on the fork origin (GitHub main)
  const spinner = ora({ text: 'Checking for latest version...', color: 'cyan' }).start();
  const latestVersion = await fetchLatestVersion();
  spinner.stop();

  if (latestVersion && semver.valid(latestVersion)) {
    if (!semver.lt(installedVersion, latestVersion)) {
      console.log(chalk.hex('#ffa203')(`  You are already on the latest version (v${installedVersion}).\n`));
      return;
    }
    console.log(`  Installed version:  ${chalk.yellow('v' + installedVersion)}`);
    console.log(`  Available version:  ${chalk.hex('#ffa203')('v' + latestVersion)}\n`);
    if (packageVersion && semver.valid(packageVersion) && semver.lt(packageVersion, latestVersion)) {
      console.log(chalk.yellow(`  This package is v${packageVersion}; run \`npx github:marcello-morsello/reversa update\` to update using the latest package.\n`));
    }
  } else {
    console.log(chalk.gray(`  Installed version: v${installedVersion}`));
    console.log(chalk.gray('  Could not check version on the fork origin. Continuing offline.\n'));
  }

  // Carregar manifest e classificar arquivos
  const manifestRead = readManifest(projectRoot);
  if (manifestRead.status === 'invalid') return reportInvalidManifest(manifestRead, chalk);
  const manifest = manifestRead.manifest;
  const state = existing.state;
  // Update instala todos os agentes do pacote, incluindo os novos
  const allAgents = listAllAgents();
  const installedEngineIds = state.engines ?? [];
  const installedEngines = ENGINES.filter(e => installedEngineIds.includes(e.id));

  const modified = [];
  const intact = [];
  const missing = [];

  for (const [relPath, hash] of Object.entries(manifest)) {
    const status = fileStatus(projectRoot, relPath, hash);
    if (status === 'modified') modified.push(relPath);
    else if (status === 'missing') missing.push(relPath);
    else intact.push(relPath);
  }

  if (modified.length > 0) {
    console.log(chalk.yellow(`  ${modified.length} file(s) modified by you, will be kept:`));
    modified.forEach(f => console.log(chalk.gray(`    ✎  ${f}`)));
    console.log('');
  }
  if (missing.length > 0) {
    console.log(chalk.cyan(`  ${missing.length} missing file(s), will be restored:`));
    missing.forEach(f => console.log(chalk.gray(`    +  ${f}`)));
    console.log('');
  }

  // Pasta de skill com arquivo que o manifest não registra fica como está (A1)
  const unowned = untrackedSkillFiles(projectRoot, manifest, allAgents, installedEngines);
  if (unowned.size > 0) {
    console.log(chalk.yellow(`  ${unowned.size} skill folder(s) hold files not installed by Reversa, will be kept:`));
    for (const [dir, files] of unowned) {
      console.log(chalk.gray(`    ?  ${dir}/ (${files.length} file(s))`));
      modified.push(...files);
    }
    console.log(chalk.gray('  To update one of them, move your files out of it and run the update again.\n'));
  }

  const toUpdate = intact.length + missing.length;
  console.log(`  ${toUpdate} file(s) will be updated.`);
  if (toUpdate === 0 && !latestVersion) {
    console.log(chalk.gray('  No files to update.\n'));
    return;
  }

  const { default: inquirer } = await import('inquirer');
  applyOrangeTheme();
  const { confirm } = await inquirer.prompt([{
    prefix: ORANGE_PREFIX,
    type: 'confirm',
    name: 'confirm',
    message: '\nConfirm update?',
    default: true,
  }]);
  if (!confirm) {
    console.log(chalk.gray('\n  Update cancelled.\n'));
    return;
  }

  const writer = new Writer(projectRoot);
  let configCreated = false;
  const appendedTo = [];
  let keptHooks = [];
  const updateSpinner = ora({ text: 'Updating agents...', color: 'cyan' }).start();

  try {
    // Reinstalar skills (intactos + ausentes; pular modificados), uma vez por destino
    for (const { agent, skillsDir, relDir } of planSkillTargets(allAgents, installedEngines)) {
      const isModified = modified.some(f => isPathUnder(f, relDir));
      if (isModified) continue;
      const dest = join(projectRoot, skillsDir, agent);
      if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
      await writer.installSkill(agent, skillsDir);
    }

    updateSpinner.text = 'Refreshing forward assets...';

    // Refrescar body templates, scripts e hooks.yml respeitando modificações do usuário
    const modifiedSet = new Set(modified.map(f => f.replace(/\\/g, '/')));
    writer.refreshForwardAssets(modifiedSet);
    writer.installSkillTemplates(new Set(intact.map(f => f.replace(/\\/g, '/'))));

    updateSpinner.text = 'Updating entry files...';

    const entryEngines = uniqueEntryFileEngines(installedEngines);

    // Atualizar entry files intactos ou ausentes
    for (const engine of entryEngines) {
      const relEntry = engine.entryFile;
      const hash = manifest[relEntry];
      if (!hash) continue; // não foi instalado pelo Reversa — não tocar
      const status = fileStatus(projectRoot, relEntry, hash);
      if (status === 'intact' || status === 'missing') {
        await writer.installEntryFile(engine, {
          force: true,
          outputFolder: existing.state.output_folder,
          forwardFolder: existing.state.forward_folder,
        });
      }
    }

    updateSpinner.text = 'Configuring legacy-edit policy...';

    // Política de edição do legado: config com default seguro quando ausente + hook opcional
    configCreated = writer.ensureReversaConfig({}, state);
    keptHooks = writer.installPolicyHooks(manifest);
    for (const name of ['plan.md', 'config.user.toml']) {
      if (missing.some(file => file.replaceAll('\\', '/') === `.reversa/${name}`)) {
        writer.writeProjectTemplate(name, state.project);
      }
    }
    // Older installations only recorded their strategy through the generated block.
    if (state.git_strategy !== 'commit') {
      writer.updateGitignore(state.output_folder, state.forward_folder, state.git_strategy !== 'gitignore');
    }

    // Entry files modificados pelo usuário recebem o parágrafo padrão por append,
    // sem apagar conteúdo (os intactos já foram reescritos com o template novo acima)
    for (const engine of entryEngines) {
      const entryPath = join(projectRoot, engine.entryFile);
      if (!existsSync(entryPath)) continue;
      const content = readFileSync(entryPath, 'utf8');
      if (content.includes('reversa-config.json')) continue;
      // Só recebe o parágrafo o arquivo com conteúdo do Reversa: instalado por ele
      // (manifest) ou mesclado no install (traz o "# Reversa" do template). O que o
      // usuário mandou manter como está ("Skip") não é tocado.
      if (!manifest[engine.entryFile] && !/^# Reversa\b/m.test(content)) continue;
      appendFileSync(
        entryPath,
        '\n\n## Política de edição do legado (Reversa)\n\n' + renderLegacyEditPolicyParagraph() + '\n',
        'utf8'
      );
      appendedTo.push(engine.entryFile);
    }

    updateSpinner.text = 'Updating version...';

    writeUpdatedVersion(projectRoot, {
      packageVersion: semver.valid(packageVersion) ? packageVersion : null,
      allAgents,
      intact,
      manifestPaths: writer.manifestPaths,
    });

    updateSpinner.text = 'Updating manifest...';

    writer.saveCreatedFiles();
    const newManifest = buildManifest(projectRoot, writer.manifestPaths);
    // Mesclar com manifest existente (preservar entradas de arquivos não tocados)
    saveManifest(projectRoot, mergeManifestAfterUpdate({ intact, modified, manifest, newManifest }));

    updateSpinner.succeed(chalk.hex('#ffa203')('Update complete!'));
  } catch (err) {
    updateSpinner.fail(chalk.red('Error during update.'));
    throw err;
  }

  if (modified.length > 0) {
    console.log(chalk.yellow(`\n  ${modified.length} file(s) kept (modified by you).`));
  }

  console.log(chalk.bold('\n  Legacy-edit policy:'));
  if (configCreated) {
    console.log(`  ${chalk.hex('#ffa203')('+')} .reversa/reversa-config.json created with the safe default (allowLegacyEdits: false).`);
  } else {
    console.log(chalk.gray('  .reversa/reversa-config.json kept its existing settings. Check outputFolder and forwardFolder for custom paths.'));
  }
  if (appendedTo.length > 0) {
    console.log(`  ${chalk.hex('#ffa203')('+')} Policy paragraph appended to: ${appendedTo.join(', ')} (your content was preserved).`);
  }
  console.log('  To let Reversa write in the legacy code, edit the file: allowLegacyEdits: true + allowedPaths with the desired globs.');
  console.log('  If your entry files carry manual exceptions, consider migrating them to allowedPaths.');
  console.log('  Optional hard enforcement for Claude Code: see .reversa/hooks/README.md');
  if (keptHooks.length > 0) {
    console.log(chalk.yellow(`  Kept as is (it differs from what Reversa installed), so it lacks this version's fixes: ${keptHooks.join(', ')}`));
  }
  console.log('');

  for (const hasSlashEngine of [true, false]) {
    const group = installedEngines.filter(e => e.usesSlashCommands === hasSlashEngine);
    if (!group.length || !allAgents.includes(IMPECCABLE_AGENT_ID)) continue;
    if (group.length !== installedEngines.length) console.log(group.map(e => e.name).join(', '));
    renderImpeccableNotice(chalk, { hasSlashEngine }).forEach(line => console.log(line));
    console.log('');
  }
}
