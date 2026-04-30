
# trackdev

CLI to quickly recall what you were working on in a Git project.

## Install

```bash
npm install -g trackdev
````

## Usage

Run inside any Git repository:

```bash
trackdev
```

## Output

Displays three sections:

### → Files

* Last 3 files you worked on
* Sorted by last modification time
* Status: modified, staged, untracked

### → Changes

* Last code changes (max 5 lines)
* Shows + (green) and - (red)

### → Git

* Last 3 Git commands executed
* Based on reflog

## Example

```
─── FILES ───────────────────────────

  │ ● src/auth/login.ts
  │   modified  2 min ago
  │
  │ ● src/utils/validator.ts
  │   staged  5 min ago
  │
  │ ● public/index.html
  │   untracked  10 min ago

─── CHANGES ─────────────────────────

  │ ● src/auth/login.ts
  │   + const validateEmail = (email) => email.includes('@')
  │   - // TODO: validate email
  │

─── GIT ─────────────────────────────

  │ ● git commit -m "fix: email validation"
  │   2 min ago
  │
  │ ● git checkout feature/login
  │   15 min ago
```

## Requirements

* Node.js >= 18
* Git installed

## Notes

* Works with modified, staged and untracked files
* Handles empty repos gracefully
* Fast (<500ms)


