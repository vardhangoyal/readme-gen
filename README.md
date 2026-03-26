# 📝 readme-gen

**Scan any project and auto-generate a professional README.md in seconds.**

Stop staring at a blank README. `readme-gen` scans your project's `package.json`, file structure, dependencies, and config files — then generates a complete, well-structured README with tech stack badges, install instructions, available scripts, and more.

## The Problem

Most open-source projects have terrible READMEs — or no README at all. Writing one from scratch is tedious: you have to document the stack, write install instructions, list scripts, describe the folder structure, and format it all nicely. So it just... doesn't get done.

**readme-gen does it in 3 seconds.**

## Install

```bash
npm install -g readme-gen-cli
```

## Usage

### Quick Generate (zero config)

```bash
cd your-project
readme-gen
```

That's it. It scans your project and generates a `README.md` in the current directory.

### Interactive Mode

```bash
readme-gen init
```

This walks you through customizing the README: edit the name, description, pick which sections to include, add key features.

### Options

```bash
# Generate for a specific directory
readme-gen generate --dir ./my-project

# Preview without writing to disk
readme-gen generate --dry-run

# Overwrite without asking
readme-gen generate --overwrite

# Custom output filename
readme-gen generate --output DOCS.md
```

## What It Detects

| Category | Detected |
|----------|----------|
| **Frameworks** | Next.js, React, Vue, Nuxt, Svelte, Express, Fastify, Hono |
| **Language** | TypeScript or JavaScript |
| **Styling** | Tailwind CSS, Sass, Styled Components |
| **Databases** | Prisma, MongoDB, PostgreSQL, Redis |
| **Testing** | Jest, Vitest, Mocha, Playwright, Cypress |
| **Tooling** | ESLint, Prettier, Docker |
| **Package Manager** | npm, yarn, pnpm, bun |
| **Other** | License, env variables, GitHub Actions, project structure |

## What It Generates

A complete README with:

- Project title with description
- Tech stack badges (auto-generated from dependencies)
- Prerequisites section
- Getting Started guide (clone, install, env setup, run)
- Available Scripts table (from `package.json`)
- Project structure tree
- Docker instructions (if Dockerfile exists)
- Contributing guide
- License section

## Example Output

Running `readme-gen` on a Next.js + Prisma + TypeScript project generates:

- Title with badges for TypeScript, Next.js, and the license
- Tech stack broken down by category
- Install instructions using the detected package manager
- Environment variables table from `.env.example`
- All npm scripts in a formatted table
- Docker build/run commands
- Standard contributing workflow

## Pair It With devconfig

Use [devconfig-cli](https://github.com/vardhangoyal/devconfig-cli) to generate your config files, then run `readme-gen` to document everything automatically.

```bash
devconfig init    # Generate configs
readme-gen        # Generate README
# Done. Ship it.
```

## Contributing

Contributions are welcome! Some ideas:

- [ ] Support Python projects (detect `requirements.txt`, `pyproject.toml`)
- [ ] Support Rust projects (detect `Cargo.toml`)
- [ ] Support Go projects (detect `go.mod`)
- [ ] Add screenshot/demo GIF section
- [ ] Add API documentation section
- [ ] Add changelog section
- [ ] Custom templates support

## License

MIT
