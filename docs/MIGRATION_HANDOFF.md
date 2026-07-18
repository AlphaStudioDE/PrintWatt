# Migration Handoff

## What is included

- complete PrintWatt v0.7 source;
- all 47 original runtime/test assets;
- Codex project instructions;
- product and architecture context;
- durable decisions;
- roadmap;
- safety/privacy boundaries;
- data model;
- repository tooling;
- integrity manifest.

## What has not been done

- no GitHub repository has been created;
- no remote has been configured;
- GitHub Pages has not been activated;
- no production URL exists;
- no claims have been made that starter power values are measured;
- no dependency/framework migration has been started.

## Migration procedure

1. Extract the ZIP into a normal project folder.
2. Open that folder as a local Codex project.
3. Paste the contents of `CODEX_FIRST_PROMPT_PL.txt`.
4. Let Codex run `npm test`.
5. Review its audit before authorizing feature work.
6. Initialize Git only after the local baseline is accepted:

```bash
git init
git add .
git commit -m "Import PrintWatt v0.7 Codex handoff"
```

7. Create/connect a GitHub repository only when the user is ready to publish.

## Source of truth

- Product intent: `docs/PRODUCT_SPEC.md`
- Durable constraints: `docs/DECISIONS.md`
- Agent workflow: `AGENTS.md`
- Current code behavior: tests + `advisor-core.js`
- Current release history: `CHANGELOG.md`
