// ─── Build the README markdown from project info ─────────

function buildReadme(info) {
  const sections = [];

  // ── Title & Description ──
  sections.push(`# ${info.name}\n`);

  if (info.description) {
    sections.push(`${info.description}\n`);
  }

  // ── Badges ──
  const badges = [];
  const lang = info.stack.find(s => s.category === 'language');
  if (lang?.name === 'TypeScript') {
    badges.push('![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)');
  }
  const framework = info.stack.find(s => s.category === 'framework');
  if (framework) {
    const badgeName = framework.name.replace('.', '');
    badges.push(`![${framework.name}](https://img.shields.io/badge/${badgeName}-000?style=flat&logo=${badgeName.toLowerCase()}&logoColor=white)`);
  }
  if (info.license) {
    badges.push(`![License](https://img.shields.io/badge/license-${encodeURIComponent(info.license)}-blue.svg)`);
  }
  if (info.version) {
    badges.push(`![Version](https://img.shields.io/badge/version-${info.version}-green.svg)`);
  }
  if (badges.length > 0) {
    sections.push(badges.join(' ') + '\n');
  }

  // ── Tech Stack ──
  if (info.stack.length > 0) {
    let stackSection = '## Tech Stack\n\n';
    const categories = {
      framework: 'Framework',
      language: 'Language',
      styling: 'Styling',
      database: 'Database',
      testing: 'Testing',
      tooling: 'Tooling',
    };

    const grouped = {};
    for (const item of info.stack) {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    }

    for (const [cat, label] of Object.entries(categories)) {
      if (grouped[cat]) {
        const items = grouped[cat].map(s => `${s.emoji} **${s.name}**`).join(' · ');
        stackSection += `- **${label}:** ${items}\n`;
      }
    }

    sections.push(stackSection);
  }

  // ── Prerequisites ──
  let prereqs = '## Prerequisites\n\n';
  prereqs += `- [Node.js](https://nodejs.org/) (v14 or higher)\n`;
  prereqs += `- [${capitalize(info.packageManager)}](https://${info.packageManager === 'npm' ? 'www.npmjs.com' : info.packageManager + 'pkg.com'})\n`;
  if (info.hasDocker) {
    prereqs += `- [Docker](https://www.docker.com/) (optional)\n`;
  }
  sections.push(prereqs);

  // ── Getting Started ──
  let started = '## Getting Started\n\n';

  // Clone
  if (info.repository) {
    const repoUrl = typeof info.repository === 'string'
      ? info.repository.replace(/^git\+/, '').replace(/\.git$/, '')
      : '';
    if (repoUrl) {
      started += `### Clone the repository\n\n`;
      started += '```bash\n';
      started += `git clone ${repoUrl}\n`;
      started += `cd ${info.name}\n`;
      started += '```\n\n';
    }
  }

  // Install
  started += `### Install dependencies\n\n`;
  started += '```bash\n';
  started += installCmd(info.packageManager);
  started += '\n```\n\n';

  // Env vars
  if (info.envVars) {
    started += `### Set up environment variables\n\n`;
    started += `Copy the example environment file:\n\n`;
    started += '```bash\n';
    started += `cp ${info.envVars.file} .env\n`;
    started += '```\n\n';
    started += 'Then fill in the values:\n\n';
    started += '| Variable | Description |\n';
    started += '|----------|-------------|\n';
    for (const v of info.envVars.vars) {
      started += `| \`${v.key}\` | ${v.example} |\n`;
    }
    started += '\n';
  }

  // Run
  const devScript = info.scripts.find(s => s.name === 'dev' || s.name === 'start');
  if (devScript) {
    started += `### Run the project\n\n`;
    started += '```bash\n';
    started += runCmd(info.packageManager, devScript.name);
    started += '\n```\n';
  }

  sections.push(started);

  // ── Available Scripts ──
  if (info.scripts.length > 0) {
    let scriptsSection = '## Available Scripts\n\n';
    scriptsSection += '| Command | Description |\n';
    scriptsSection += '|---------|-------------|\n';

    for (const s of info.scripts) {
      const desc = s.description || `\`${s.command}\``;
      scriptsSection += `| \`${runCmd(info.packageManager, s.name)}\` | ${desc} |\n`;
    }

    sections.push(scriptsSection);
  }

  // ── Project Structure ──
  if (info.structure.length > 0) {
    let structSection = '## Project Structure\n\n';
    structSection += '```\n';
    structSection += `${info.name}/\n`;
    for (const item of info.structure) {
      const icon = item.type === 'dir' ? '📁' : '📄';
      structSection += `├── ${item.name}\n`;
    }
    structSection += '```\n';
    sections.push(structSection);
  }

  // ── Docker ──
  if (info.hasDocker) {
    let dockerSection = '## Docker\n\n';
    dockerSection += '```bash\n';
    dockerSection += '# Build the image\n';
    dockerSection += `docker build -t ${info.name} .\n\n`;
    dockerSection += '# Run the container\n';
    dockerSection += `docker run -p 3000:3000 ${info.name}\n`;
    dockerSection += '```\n';
    sections.push(dockerSection);
  }

  // ── Contributing ──
  let contrib = '## Contributing\n\n';
  if (info.contributing) {
    contrib += 'Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to contribute.\n';
  } else {
    contrib += 'Contributions are welcome! Here\'s how to get started:\n\n';
    contrib += '1. Fork the repository\n';
    contrib += '2. Create your feature branch (`git checkout -b feature/amazing-feature`)\n';
    contrib += '3. Commit your changes (`git commit -m \'feat: add amazing feature\'`)\n';
    contrib += '4. Push to the branch (`git push origin feature/amazing-feature`)\n';
    contrib += '5. Open a Pull Request\n';
  }
  sections.push(contrib);

  // ── License ──
  if (info.license) {
    let licenseSection = '## License\n\n';
    licenseSection += `This project is licensed under the ${info.license} License — see the [LICENSE](LICENSE) file for details.\n`;
    sections.push(licenseSection);
  }

  return sections.join('\n') + '\n';
}

// ─── Helpers ─────────────────────────────────────────────

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function installCmd(pm) {
  switch (pm) {
    case 'yarn': return 'yarn install';
    case 'pnpm': return 'pnpm install';
    case 'bun': return 'bun install';
    default: return 'npm install';
  }
}

function runCmd(pm, script) {
  switch (pm) {
    case 'yarn': return `yarn ${script}`;
    case 'pnpm': return `pnpm ${script}`;
    case 'bun': return `bun run ${script}`;
    default: return `npm run ${script}`;
  }
}

module.exports = { buildReadme };
