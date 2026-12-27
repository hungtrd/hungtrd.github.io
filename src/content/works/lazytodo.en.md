## Overview

lazytodo is a task manager that lives in the terminal. Add a task with one command, or open a kanban board when you want to see everything at once. Tasks are stored in a plain JSONL file you can read, and they sync between machines through a git repo you own.

## How it works

The CLI and the board work on the same file, so a task added from a script shows up on an open board within about a second.

- **Scriptable CLI:** every command takes `--json`, and each task has a permanent ID that scripts can rely on.
- **Spaces and tags:** group tasks by area, such as `home` or `work/api`, and bind a folder to a space so `--here` picks the right one.
- **Kanban TUI:** Vim-style keys, live filter, backlog, archive and undo.
- **Git sync:** edits are merged field by field. Change the due date on one machine and the status on another, and both survive.
- **Agent-safe mode:** set `LAZYTODO_AGENT_MODE=1` and an AI agent can manage tasks, but the binary refuses permanent deletes and config changes.

## Install

On macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/hungtrd/lazytodo/master/install.sh | sh
```

Then run `lazytodo ui` to open the board.
