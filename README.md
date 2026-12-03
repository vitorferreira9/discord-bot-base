<div align="center">

# 🤖 Discord Bot Base

**A clean, typed, ready-to-grow foundation for Discord bots.**
Run one bot or many in the same process, with or without a database: all from your `.env`.

<br />

![Node.js](https://img.shields.io/badge/Node.js-22.12+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-optional-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-F7DF1E?style=for-the-badge)](LICENSE)

<br />

[**Getting started**](#-getting-started) ·
[**Configuration**](#%EF%B8%8F-configuration) ·
[**Instances**](#-instances) ·
[**Database**](#%EF%B8%8F-database) ·
[**Commands**](#-creating-commands) ·
[**Events**](#-creating-events)

</div>

<br />

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧩 One or many instances</h3>
      Put a <code>DISCORD_TOKEN</code> in <code>.env</code> and you're done. Need more bots? One file per bot in <code>src/instances</code>, all in the same process.
    </td>
    <td width="50%" valign="top">
      <h3>🗄️ Optional MongoDB</h3>
      Without <code>MONGODB_URI</code>, the bot runs with no database. With it, it connects through Mongoose and applies pending migrations.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📂 Automatic loading</h3>
      Commands and events are read from their folders, at any nesting level. Just create the file.
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Smart registration</h3>
      Slash commands are only sent to Discord when something changed, so there are no wasted calls on every boot.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>⏱️ Per-command cooldown</h3>
      Set <code>cooldown: 5</code> and per-user rate limiting just works, with an automatic reply.
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ End-to-end typing</h3>
      Events typed by name (<code>Event&lt;Events.X&gt;</code>) and commands with <code>satisfies Command</code>: autocomplete everywhere.
    </td>
  </tr>
</table>

<br />

## 🚀 Getting started

> [!NOTE]
> You need **Node.js 22.12+** and a bot created in the [Discord Developer Portal](https://discord.com/developers/applications).

**1. Install the dependencies**

```bash
npm install
```

**2. Create the `.env` and add your bot token**

```bash
cp .env.example .env
```

```env
DISCORD_TOKEN=your-token-here
```

**3. Run it**

```bash
npm run dev
```

If everything went well, you'll see something like this:

```text
ℹ Banco de dados desativado (MONGODB_URI não definido).
ℹ Iniciando 1 instância(s)...
✔ [bot] Online como MyBot#1234 | Comandos: 1 | Eventos: 2
```

Now use `/ping` in any server the bot is in. 🏓

<details>
<summary><b>🏭 Running in production</b></summary>
<br />

```bash
npm run build
npm start
```

The compiled code goes to `dist/`. The process shuts down cleanly on `SIGINT`/`SIGTERM`, disconnecting the bots and the database.

</details>

<br />

## ⚙️ Configuration

All configuration lives in `.env`:

| Variable          | Default         | Description                                                                         |
| :---------------- | :-------------- | :---------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`   | —               | Bot token. When set, runs **a single instance** and ignores `src/instances`.        |
| `BOT_STATUS`      | —               | Status shown by the bot (single-instance mode).                                     |
| `INSTANCES_PATH`  | `src/instances` | Alternative folder for instance files.                                              |
| `MONGODB_URI`     | —               | MongoDB URI. Without it, the bot runs **without a database**.                       |
| `MONGODB_DB_NAME` | `discord-bot`   | Database name.                                                                      |

> [!IMPORTANT]
> You must set `DISCORD_TOKEN` **or** create at least one instance file. With neither, the bot warns you and exits.

<br />

## 🧩 Instances

The mode is picked automatically at startup:

```mermaid
flowchart TD
    A([npm start]) --> B{DISCORD_TOKEN<br/>in .env?}
    B -- yes --> C[🤖 One instance<br/>using the .env token]
    B -- no --> D[📂 Reads src/instances]
    D --> E[🤖 One bot per file]
    C --> F{MONGODB_URI<br/>in .env?}
    E --> F
    F -- yes --> G[🗄️ Connects and runs migrations]
    F -- no --> H[🚫 Continues without a database]
    G --> I([✅ Logs in to Discord])
    H --> I
```

### Single instance

Fill in `DISCORD_TOKEN` in `.env`. That's it.

### Multiple instances

Leave `DISCORD_TOKEN` **empty** and create one file per bot in `src/instances/`, using [`_example.ts`](src/instances/_example.ts) as a template:

```ts
// src/instances/my-bot.ts
import type { InstanceConfig } from "@/core/types/instance";

export default {
  token: process.env.MY_BOT_TOKEN ?? "",
  status: "Online",
  disabled: false,
} satisfies InstanceConfig;
```

| Rule                       | Effect                                          |
| :------------------------- | :---------------------------------------------- |
| File name                  | Becomes the instance id in the logs (`[my-bot]`). |
| File starts with `_`       | It's ignored (like `_example.ts`).              |
| `disabled: true`           | The instance is skipped.                        |

> [!TIP]
> Files in this folder (except the example) are already in `.gitignore`. Still, prefer reading the token from an environment variable, as in the example above.

<br />

## 🗄️ Database

The database is **fully optional**. It turns on when `MONGODB_URI` is in `.env`:

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net
MONGODB_DB_NAME=my-bot
```

- **Models** live in [`src/database/models`](src/database/models). There's an example `guild` model.
- **Migrations** live in [`src/database/migrations`](src/database/migrations). Each one runs only once and is recorded in the database.

<details>
<summary><b>📝 Migration example</b></summary>
<br />

```ts
// src/database/migrations/index.ts
import { models } from "@/database/models";

const migrations: Migration[] = [
  {
    id: "001_guild_index",
    up: async () => {
      await models.guild.syncIndexes();
    },
  },
];
```

</details>

> [!WARNING]
> With the database off, any use of a model fails **immediately** with a clear error, instead of hanging while it waits for a connection that never comes.

<br />

## 💬 Creating commands

Create a file anywhere inside `src/commands/`. It's loaded and registered automatically.

```ts
// src/commands/general/hello.ts
import type { Command } from "@/core/types/command";

export default {
  name: "hello",
  description: "Says hello",
  cooldown: 5,
  execute: async (client, interaction) => {
    await interaction.reply(`Hello, ${interaction.user}! 👋`);
  },
} satisfies Command;
```

<details>
<summary><b>🔧 All command options</b></summary>
<br />

| Field                      | Type                                     | Description                                     |
| :------------------------- | :--------------------------------------- | :---------------------------------------------- |
| `name`                     | `string`                                 | Slash command name.                             |
| `description`              | `string`                                 | Description shown in Discord.                   |
| `options`                  | `ApplicationCommandOptionData[]`         | Command arguments.                              |
| `defaultMemberPermissions` | `PermissionResolvable`                   | Permissions required to see and use the command. |
| `cooldown`                 | `number`                                 | Wait time between uses, in seconds.             |
| `execute`                  | `(client, interaction) => Promise<void>` | What the command does.                          |

Errors thrown inside `execute` are caught and logged, and the user gets a friendly message.

</details>

<br />

## 🎧 Creating events

Create a file in `src/events/`. Parameters are typed from the event name:

```ts
// src/events/guild/memberAdd.ts
import { Events } from "discord.js";
import type { Event } from "@/core/types/event";

export default {
  name: Events.GuildMemberAdd,
  execute: async (client, member) => {
    // member is already typed as GuildMember ✨
  },
} satisfies Event<Events.GuildMemberAdd>;
```

> [!NOTE]
> Events that rely on privileged intents (such as `GuildMembers`) require adding the intent in [`src/core/classes/Instance.ts`](src/core/classes/Instance.ts) **and** enabling it in the Developer Portal.

<details>
<summary><b>🧭 Routes for buttons and menus</b></summary>
<br />

For component interactions, add `routes` to `execute`. The handler is only called when the `customId` starts with one of these routes (before the `:`):

```ts
const execute: Event<Events.InteractionCreate>["execute"] = async (client, interaction) => {
  if (!interaction.isButton()) return;
  const [, id] = interaction.customId.split(":"); // "confirm:123" → "123"
  // ...
};
execute.routes = ["confirm"];

export default { name: Events.InteractionCreate, execute } satisfies Event<Events.InteractionCreate>;
```

</details>

<br />

## 📁 Structure

```text
src/
├── 💬 commands/       Slash commands (one file per command)
├── 🎧 events/         Client events (one file per handler)
├── 🧩 instances/      Instance configuration (multi-instance mode)
├── 🗄️ database/       Connection, models and migrations
├── ⚙️ core/           Client, Handler, Instance and config loader
├── 🛠️ utils/          Logger
└── 🚪 index.ts        Entry point
```

<br />

## 📜 Scripts

| Command            | What it does                     |
| :----------------- | :------------------------------- |
| `npm run dev`      | Runs with hot reload (tsx)       |
| `npm run build`    | Compiles to `dist/`              |
| `npm start`        | Runs the compiled build          |
| `npm test`         | Typecheck + tests                |
| `npm run lint`     | Checks the code with ESLint      |
| `npm run lint:fix` | Fixes what it can automatically  |

<br />

## 🤝 Contributing

Contributions are welcome! Before opening a PR:

```bash
npm test && npm run lint
```

<br />

## 📄 License

Distributed under the **MIT** license. See [`LICENSE`](LICENSE) for details.

<br />

<div align="center">

Made with 💜 and TypeScript

</div>
