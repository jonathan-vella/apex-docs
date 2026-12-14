# Repository instructions

## Writing documentation

Before finishing any task that creates or edits `content/docs/`, README files,
reader-facing component text, or PR descriptions, apply
`.github/skills/unslop/SKILL.md` to the draft. Load the skill explicitly. If the client
does not expose it, read that file and apply its rules directly. Do not rely on
automatic invocation.

Check technical claims before editing their wording. Use the pinned `apex-plugins`
tag and commit in `apex-source.json` for product behavior and this repository for
site commands. Distinguish source-confirmed behavior, locally exercised commands,
and untested Azure deployment steps.

Keep deployment guidance centered on APEX agent selection, required evidence,
and owner approvals. Do not introduce a separate manual deployment tutorial.

Preserve exact code, identifiers, source quotations, and historical facts. Date
historical examples and explain limitations outside verbatim records. Record any
verbatim exemption from the writing pass.

Preserve published routes, heading anchors, and redirect targets in
`scripts/redirects.mjs`. Do not overwrite imported binary assets under
`public/downloads/` or `public/images/`, or change `migration-source.json` to
bypass preservation checks. Use new filenames for replacement diagrams.
