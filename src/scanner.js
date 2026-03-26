const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const { glob } = require('glob');
const { buildReadme } = require('./builder');

// ─── Detect package manager ──────────────────────────────
function detectPackageManager(dir) {
  if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(dir, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(dir, 'bun.lockb'))) return 'bun';
  return 'npm';
}

// ─── Detect frameworks and tech stack ────────────────────
function detectStack(pkg, dir) {
  const allDeps = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
  };
  const stack = [];

  // Frameworks
  if (allDeps['next']) stack.push({ name: 'Next.js', emoji: '▲', category: 'framework' });
  else if (allDeps['nuxt']) stack.push({ name: 'Nuxt', emoji: '💚', category: 'framework' });
  else if (allDeps['react']) stack.push({ name: 'React', emoji: '⚛️', category: 'framework' });
  else if (allDeps['vue']) stack.push({ name: 'Vue.js', emoji: '💚', category: 'framework' });
  else if (allDeps['svelte'] || allDeps['@sveltejs/kit']) stack.push({ name: 'Svelte', emoji: '🔥', category: 'framework' });
  else if (allDeps['express']) stack.push({ name: 'Express', emoji: '🚂', category: 'framework' });
  else if (allDeps['fastify']) stack.push({ name: 'Fastify', emoji: '⚡', category: 'framework' });
  else if (allDeps['hono']) stack.push({ name: 'Hono', emoji: '🔥', category: 'framework' });

  // Language
  if (allDeps['typescript'] || fs.existsSync(path.join(dir, 'tsconfig.json'))) {
    stack.push({ name: 'TypeScript', emoji: '🔷', category: 'language' });
  } else {
    stack.push({ name: 'JavaScript', emoji: '🟨', category: 'language' });
  }

  // Styling
  if (allDeps['tailwindcss']) stack.push({ name: 'Tailwind CSS', emoji: '🎨', category: 'styling' });
  if (allDeps['sass'] || allDeps['node-sass']) stack.push({ name: 'Sass', emoji: '🎀', category: 'styling' });
  if (allDeps['styled-components']) stack.push({ name: 'Styled Components', emoji: '💅', category: 'styling' });

  // Database
  if (allDeps['prisma'] || allDeps['@prisma/client']) stack.push({ name: 'Prisma', emoji: '🔺', category: 'database' });
  if (allDeps['mongoose'] || allDeps['mongodb']) stack.push({ name: 'MongoDB', emoji: '🍃', category: 'database' });
  if (allDeps['pg'] || allDeps['postgres']) stack.push({ name: 'PostgreSQL', emoji: '🐘', category: 'database' });
  if (allDeps['redis'] || allDeps['ioredis']) stack.push({ name: 'Redis', emoji: '🔴', category: 'database' });

  // Testing
  if (allDeps['jest']) stack.push({ name: 'Jest', emoji: '🃏', category: 'testing' });
  if (allDeps['vitest']) stack.push({ name: 'Vitest', emoji: '⚡', category: 'testing' });
  if (allDeps['mocha']) stack.push({ name: 'Mocha', emoji: '☕', category: 'testing' });
  if (allDeps['playwright'] || allDeps['@playwright/test']) stack.push({ name: 'Playwright', emoji: '🎭', category: 'testing' });
  if (allDeps['cypress']) stack.push({ name: 'Cypress', emoji: '🌲', category: 'testing' });

  // Tooling
  if (allDeps['eslint']) stack.push({ name: 'ESLint', emoji: '📏', category: 'tooling' });
  if (allDeps['prettier']) stack.push({ name: 'Prettier', emoji: '✨', category: 'tooling' });
  if (allDeps['docker-compose'] || fs.existsSync(path.join(dir, 'Dockerfile'))) {
    stack.push({ name: 'Docker', emoji: '🐳', category: 'tooling' });
  }

  return stack;
}

// ─── Detect license ──────────────────────────────────────
function detectLicense(pkg, dir) {
  if (pkg.license) return pkg.license;

  const licenseFile = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE']
    .find(f => fs.existsSync(path.join(dir, f)));

  if (licenseFile) {
    const content = fs.readFileSync(path.join(dir, licenseFile), 'utf-8');
    if (content.includes('MIT')) return 'MIT';
    if (content.includes('Apache')) return 'Apache-2.0';
    if (content.includes('GNU GENERAL PUBLIC')) return 'GPL-3.0';
    if (content.includes('BSD')) return 'BSD-3-Clause';
    if (content.includes('ISC')) return 'ISC';
    return 'See LICENSE file';
  }
  return null;
}

// ─── Detect project structure ────────────────────────────
async function detectStructure(dir) {
  const structure = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  const importantDirs = ['src', 'lib', 'app', 'pages', 'components', 'api', 'utils', 'hooks',
    'services', 'models', 'routes', 'middleware', 'config', 'public', 'assets',
    'styles', 'tests', '__tests__', 'test', 'scripts', 'docs', '.github'];

  const importantFiles = ['package.json', 'tsconfig.json', 'Dockerfile', 'docker-compose.yml',
    '.env.example', 'Makefile', '.eslintrc', 'eslint.config.mjs', '.prettierrc',
    'jest.config.json', 'vitest.config.ts', 'tailwind.config.js', 'next.config.js',
    'vite.config.ts', 'webpack.config.js'];

  for (const entry of entries) {
    if (entry.name.startsWith('.') && !importantDirs.includes(entry.name)) continue;
    if (entry.name === 'node_modules') continue;

    if (entry.isDirectory() && importantDirs.includes(entry.name)) {
      structure.push({ name: entry.name + '/', type: 'dir' });
    } else if (entry.isFile() && importantFiles.includes(entry.name)) {
      structure.push({ name: entry.name, type: 'file' });
    }
  }

  return structure;
}

// ─── Extract scripts info ────────────────────────────────
function extractScripts(pkg) {
  if (!pkg.scripts) return [];

  const scriptDescriptions = {
    'dev': 'Start development server',
    'start': 'Start the application',
    'build': 'Build for production',
    'test': 'Run tests',
    'lint': 'Lint the codebase',
    'format': 'Format code with Prettier',
    'preview': 'Preview production build',
    'typecheck': 'Run TypeScript type checking',
    'db:push': 'Push database schema',
    'db:migrate': 'Run database migrations',
    'db:seed': 'Seed the database',
    'docker:build': 'Build Docker image',
    'docker:run': 'Run Docker container',
    'clean': 'Clean build artifacts',
    'prepare': 'Setup git hooks',
  };

  return Object.entries(pkg.scripts).map(([name, cmd]) => ({
    name,
    command: cmd,
    description: scriptDescriptions[name] || null,
  }));
}

// ─── Check for env example ───────────────────────────────
function detectEnvVars(dir) {
  const envFile = ['.env.example', '.env.sample', '.env.template']
    .find(f => fs.existsSync(path.join(dir, f)));

  if (!envFile) return null;

  const content = fs.readFileSync(path.join(dir, envFile), 'utf-8');
  const vars = content
    .split('\n')
    .filter(line => line.trim() && !line.startsWith('#'))
    .map(line => {
      const [key, ...rest] = line.split('=');
      return { key: key.trim(), example: rest.join('=').trim() || 'your_value_here' };
    });

  return { file: envFile, vars };
}

// ─── Check for contributing guide ────────────────────────
function hasContributing(dir) {
  return ['CONTRIBUTING.md', 'CONTRIBUTING', '.github/CONTRIBUTING.md']
    .some(f => fs.existsSync(path.join(dir, f)));
}

// ─── Main scan and generate ──────────────────────────────
async function scanAndGenerate(opts) {
  const dir = path.resolve(opts.dir || '.');
  const outputFile = opts.output || 'README.md';
  const outputPath = path.join(dir, outputFile);

  // Check if README already exists
  if (!opts.overwrite && !opts.dryRun && fs.existsSync(outputPath)) {
    const inquirer = require('inquirer');
    const { confirm } = await inquirer.prompt([{
      type: 'confirm',
      name: 'confirm',
      message: `${outputFile} already exists. Overwrite?`,
      default: false,
    }]);
    if (!confirm) {
      console.log(chalk.yellow('  Aborted.'));
      return;
    }
  }

  const spinner = ora('Scanning project...').start();

  // Check for package.json
  const pkgPath = path.join(dir, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    spinner.fail('No package.json found. Are you in a Node.js project?');
    return;
  }

  const pkg = await fs.readJson(pkgPath);

  spinner.text = 'Detecting tech stack...';
  const stack = detectStack(pkg, dir);

  spinner.text = 'Analyzing project structure...';
  const structure = await detectStructure(dir);

  spinner.text = 'Extracting scripts and metadata...';
  const scripts = extractScripts(pkg);
  const license = detectLicense(pkg, dir);
  const packageManager = detectPackageManager(dir);
  const envVars = detectEnvVars(dir);
  const contributing = hasContributing(dir);

  spinner.text = 'Generating README...';

  const projectInfo = {
    name: pkg.name || path.basename(dir),
    description: pkg.description || '',
    version: pkg.version || '1.0.0',
    stack,
    structure,
    scripts,
    license,
    packageManager,
    envVars,
    contributing,
    hasDocker: fs.existsSync(path.join(dir, 'Dockerfile')),
    hasGithubActions: fs.existsSync(path.join(dir, '.github/workflows')),
    author: typeof pkg.author === 'string' ? pkg.author : (pkg.author?.name || ''),
    repository: pkg.repository?.url || pkg.repository || '',
    homepage: pkg.homepage || '',
  };

  const readme = buildReadme(projectInfo);

  if (opts.dryRun) {
    spinner.succeed('Preview generated:\n');
    console.log(chalk.gray('─'.repeat(60)));
    console.log(readme);
    console.log(chalk.gray('─'.repeat(60)));
    console.log(chalk.yellow(`\n  Dry run — nothing written to disk.`));
  } else {
    await fs.writeFile(outputPath, readme, 'utf-8');
    spinner.succeed(`README.md generated!\n`);
    console.log(`  ${chalk.green('✓')} ${chalk.white(outputPath)}`);

    // Print summary
    console.log();
    console.log(chalk.bold.white('  Detected:'));
    console.log(`  ${chalk.cyan('Stack:')} ${stack.map(s => s.name).join(', ')}`);
    console.log(`  ${chalk.cyan('Scripts:')} ${scripts.length} npm scripts`);
    if (license) console.log(`  ${chalk.cyan('License:')} ${license}`);
    if (envVars) console.log(`  ${chalk.cyan('Env vars:')} ${envVars.vars.length} variables from ${envVars.file}`);
  }

  console.log();
}

module.exports = { scanAndGenerate, detectStack, detectLicense, detectStructure };
