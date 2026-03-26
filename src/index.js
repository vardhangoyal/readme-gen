const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const path = require('path');
const fs = require('fs-extra');
const { detectStack, detectLicense, detectStructure } = require('./scanner');
const { buildReadme } = require('./builder');

async function runInteractive(dir) {
  const resolvedDir = path.resolve(dir);
  const pkgPath = path.join(resolvedDir, 'package.json');

  let pkg = {};
  let hasPackageJson = fs.existsSync(pkgPath);

  if (hasPackageJson) {
    pkg = await fs.readJson(pkgPath);
    console.log(chalk.gray(`  Found package.json for "${pkg.name || 'unnamed'}"\n`));
  }

  // Step 1: Basic info (pre-fill from package.json if available)
  const basics = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Project name:',
      default: pkg.name || path.basename(resolvedDir),
    },
    {
      type: 'input',
      name: 'description',
      message: 'Short description:',
      default: pkg.description || '',
    },
    {
      type: 'input',
      name: 'author',
      message: 'Author:',
      default: (typeof pkg.author === 'string' ? pkg.author : pkg.author?.name) || '',
    },
  ]);

  // Step 2: What sections do you want?
  const { selectedSections } = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'selectedSections',
      message: 'Which sections should the README include?',
      choices: [
        { name: 'Tech Stack', value: 'stack', checked: true },
        { name: 'Prerequisites', value: 'prereqs', checked: true },
        { name: 'Getting Started (install + run)', value: 'started', checked: true },
        { name: 'Available Scripts', value: 'scripts', checked: true },
        { name: 'Project Structure', value: 'structure', checked: true },
        { name: 'Environment Variables', value: 'env', checked: true },
        { name: 'Docker', value: 'docker', checked: true },
        { name: 'Contributing', value: 'contributing', checked: true },
        { name: 'License', value: 'license', checked: true },
      ],
    },
  ]);

  // Step 3: Any extra features to mention?
  const { features } = await inquirer.prompt([
    {
      type: 'input',
      name: 'features',
      message: 'Key features (comma-separated, or leave blank):',
      default: '',
    },
  ]);

  // Scan and build
  const spinner = ora('Scanning project and generating README...').start();

  const stack = hasPackageJson ? detectStack(pkg, resolvedDir) : [];
  const structure = await detectStructure(resolvedDir);
  const scripts = hasPackageJson && pkg.scripts
    ? Object.entries(pkg.scripts).map(([name, cmd]) => ({ name, command: cmd, description: null }))
    : [];

  const projectInfo = {
    name: basics.name,
    description: basics.description,
    version: pkg.version || '1.0.0',
    stack: selectedSections.includes('stack') ? stack : [],
    structure: selectedSections.includes('structure') ? structure : [],
    scripts: selectedSections.includes('scripts') ? scripts : [],
    license: selectedSections.includes('license') ? detectLicense(pkg, resolvedDir) : null,
    packageManager: 'npm',
    envVars: null,
    contributing: selectedSections.includes('contributing'),
    hasDocker: selectedSections.includes('docker') && fs.existsSync(path.join(resolvedDir, 'Dockerfile')),
    hasGithubActions: fs.existsSync(path.join(resolvedDir, '.github/workflows')),
    author: basics.author,
    repository: pkg.repository?.url || pkg.repository || '',
    homepage: pkg.homepage || '',
  };

  let readme = buildReadme(projectInfo);

  // Add features section if provided
  if (features.trim()) {
    const featureList = features.split(',').map(f => f.trim()).filter(Boolean);
    if (featureList.length > 0) {
      let featSection = '\n## Features\n\n';
      for (const feat of featureList) {
        featSection += `- ${feat}\n`;
      }
      // Insert after description
      const descEnd = readme.indexOf('\n## ');
      if (descEnd !== -1) {
        readme = readme.slice(0, descEnd) + featSection + readme.slice(descEnd);
      }
    }
  }

  const outputPath = path.join(resolvedDir, 'README.md');

  // Check for existing
  if (fs.existsSync(outputPath)) {
    spinner.stop();
    const { confirm } = await inquirer.prompt([{
      type: 'confirm',
      name: 'confirm',
      message: 'README.md already exists. Overwrite?',
      default: false,
    }]);
    if (!confirm) {
      console.log(chalk.yellow('  Aborted.'));
      return;
    }
  }

  await fs.writeFile(outputPath, readme, 'utf-8');
  spinner.succeed('README.md generated!\n');
  console.log(`  ${chalk.green('✓')} ${chalk.white(outputPath)}\n`);
}

module.exports = { runInteractive };
