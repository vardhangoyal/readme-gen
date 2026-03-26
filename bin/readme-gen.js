#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const path = require('path');
const { runInteractive } = require('../src/index');
const { scanAndGenerate } = require('../src/scanner');
const pkg = require('../package.json');

const banner = `
${chalk.bold.green('╔══════════════════════════════════════════╗')}
${chalk.bold.green('║')}  ${chalk.bold.white('📝 readme-gen')} ${chalk.gray(`v${pkg.version}`)}                    ${chalk.bold.green('║')}
${chalk.bold.green('║')}  ${chalk.gray('Auto-generate READMEs from your code')}   ${chalk.bold.green('║')}
${chalk.bold.green('╚══════════════════════════════════════════╝')}
`;

program
  .name('readme-gen')
  .description('Scan a project and auto-generate a professional README.md')
  .version(pkg.version);

program
  .command('generate')
  .alias('g')
  .description('Scan current project and generate README.md')
  .option('-d, --dir <path>', 'Project directory to scan', '.')
  .option('-o, --output <file>', 'Output filename', 'README.md')
  .option('--overwrite', 'Overwrite existing README without asking', false)
  .option('--dry-run', 'Preview the README without writing to disk', false)
  .action(async (opts) => {
    console.log(banner);
    await scanAndGenerate(opts);
  });

program
  .command('init')
  .description('Interactive mode — answer questions to customize your README')
  .option('-d, --dir <path>', 'Project directory to scan', '.')
  .action(async (opts) => {
    console.log(banner);
    await runInteractive(opts.dir);
  });

// Default to generate if no command given
if (process.argv.length <= 2) {
  console.log(banner);
  scanAndGenerate({ dir: '.', output: 'README.md', overwrite: false, dryRun: false }).catch(console.error);
} else {
  program.parse();
}
