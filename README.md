<div align="center">

# 🤖 Discord Bot Base

**Uma base limpa, tipada e pronta para crescer para bots de Discord.**
Rode um bot ou vários no mesmo processo, com ou sem banco de dados: tudo pelo `.env`.

<br />

![Node.js](https://img.shields.io/badge/Node.js-22.12+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-opcional-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
[![License: MIT](https://img.shields.io/badge/licença-MIT-F7DF1E?style=for-the-badge)](LICENSE)

<br />

[**Começando**](#-começando) ·
[**Configuração**](#%EF%B8%8F-configuração) ·
[**Instâncias**](#-instâncias) ·
[**Banco de dados**](#%EF%B8%8F-banco-de-dados) ·
[**Criando comandos**](#-criando-comandos) ·
[**Criando eventos**](#-criando-eventos)

</div>

<br />

## ✨ Recursos

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧩 Uma ou várias instâncias</h3>
      Um <code>DISCORD_TOKEN</code> no <code>.env</code> e pronto. Precisa de mais bots? Um arquivo por bot em <code>src/instances</code>, todos no mesmo processo.
    </td>
    <td width="50%" valign="top">
      <h3>🗄️ MongoDB opcional</h3>
      Sem <code>MONGODB_URI</code>, o bot roda sem banco. Com ela, conecta via Mongoose e aplica as migrations pendentes.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📂 Carregamento automático</h3>
      Comandos e eventos são lidos das pastas, em qualquer nível de subpasta. Basta criar o arquivo.
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Registro inteligente</h3>
      Os slash commands só são enviados ao Discord quando algo mudou, sem chamadas à toa a cada boot.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>⏱️ Cooldown por comando</h3>
      Defina <code>cooldown: 5</code> e o limite por usuário já funciona, com resposta automática.
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Tipagem de ponta a ponta</h3>
      Eventos tipados pelo nome (<code>Event&lt;Events.X&gt;</code>) e comandos com <code>satisfies Command</code>: autocomplete em tudo.
    </td>
  </tr>
</table>

<br />

## 🚀 Começando

> [!NOTE]
> Você precisa do **Node.js 22.12+** e de um bot criado no [Discord Developer Portal](https://discord.com/developers/applications).

**1. Instale as dependências**

```bash
npm install
```

**2. Crie o `.env` e coloque o token do bot**

```bash
cp .env.example .env
```

```env
DISCORD_TOKEN=seu-token-aqui
```

**3. Rode**

```bash
npm run dev
```

Se tudo deu certo, você verá algo assim:

```text
ℹ Banco de dados desativado (MONGODB_URI não definido).
ℹ Iniciando 1 instância(s)...
✔ [bot] Online como MeuBot#1234 | Comandos: 1 | Eventos: 2
```

Agora use `/ping` em qualquer servidor onde o bot esteja. 🏓

<details>
<summary><b>🏭 Rodando em produção</b></summary>
<br />

```bash
npm run build
npm start
```

O código compilado vai para `dist/`. O processo encerra de forma limpa com `SIGINT`/`SIGTERM`, desconectando os bots e o banco.

</details>

<br />

## ⚙️ Configuração

Toda a configuração fica no `.env`:

| Variável          | Padrão        | Descrição                                                                          |
| :---------------- | :------------ | :--------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`   | —             | Token do bot. Quando definido, roda **uma instância** e ignora `src/instances`.   |
| `BOT_STATUS`      | —             | Status exibido pelo bot (modo instância única).                                    |
| `INSTANCES_PATH`  | `src/instances` | Pasta alternativa para os arquivos de instância.                                 |
| `MONGODB_URI`     | —             | URI do MongoDB. Sem ela, o bot roda **sem banco**.                                 |
| `MONGODB_DB_NAME` | `discord-bot` | Nome do banco.                                                                     |

> [!IMPORTANT]
> É preciso definir `DISCORD_TOKEN` **ou** criar ao menos um arquivo de instância. Sem nenhum dos dois, o bot avisa e encerra.

<br />

## 🧩 Instâncias

O modo é escolhido sozinho na inicialização:

```mermaid
flowchart TD
    A([npm start]) --> B{DISCORD_TOKEN<br/>no .env?}
    B -- sim --> C[🤖 Uma instância<br/>usando o token do .env]
    B -- não --> D[📂 Lê src/instances]
    D --> E[🤖 Um bot por arquivo]
    C --> F{MONGODB_URI<br/>no .env?}
    E --> F
    F -- sim --> G[🗄️ Conecta e roda migrations]
    F -- não --> H[🚫 Segue sem banco]
    G --> I([✅ Login no Discord])
    H --> I
```

### Instância única

Preencha `DISCORD_TOKEN` no `.env`. Só isso.

### Múltiplas instâncias

Deixe `DISCORD_TOKEN` **vazio** e crie um arquivo por bot em `src/instances/`, usando o [`_example.ts`](src/instances/_example.ts) como modelo:

```ts
// src/instances/meu-bot.ts
import type { InstanceConfig } from "@/core/types/instance";

export default {
  token: process.env.MEU_BOT_TOKEN ?? "",
  status: "Online",
  disabled: false,
} satisfies InstanceConfig;
```

| Regra                                   | Efeito                                         |
| :-------------------------------------- | :--------------------------------------------- |
| Nome do arquivo                         | Vira o id da instância nos logs (`[meu-bot]`). |
| Arquivo começa com `_`                  | É ignorado (como o `_example.ts`).             |
| `disabled: true`                        | A instância é pulada.                          |

> [!TIP]
> Os arquivos dessa pasta (exceto o exemplo) já estão no `.gitignore`. Mesmo assim, prefira ler o token de uma variável de ambiente, como no exemplo acima.

<br />

## 🗄️ Banco de dados

O banco é **totalmente opcional**. Ele liga quando existe `MONGODB_URI` no `.env`:

```env
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net
MONGODB_DB_NAME=meu-bot
```

- **Models** ficam em [`src/database/models`](src/database/models). Há um `guild` de exemplo.
- **Migrations** ficam em [`src/database/migrations`](src/database/migrations). Cada uma roda uma única vez e fica registrada no banco.

<details>
<summary><b>📝 Exemplo de migration</b></summary>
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
> Com o banco desligado, qualquer uso de model falha **na hora**, com erro claro, em vez de ficar travado esperando uma conexão que nunca vem.

<br />

## 💬 Criando comandos

Crie um arquivo em qualquer lugar dentro de `src/commands/`. Ele é carregado e registrado sozinho.

```ts
// src/commands/general/ola.ts
import type { Command } from "@/core/types/command";

export default {
  name: "ola",
  description: "Diz olá",
  cooldown: 5,
  execute: async (client, interaction) => {
    await interaction.reply(`Olá, ${interaction.user}! 👋`);
  },
} satisfies Command;
```

<details>
<summary><b>🔧 Todas as opções de um comando</b></summary>
<br />

| Campo                      | Tipo                              | Descrição                                          |
| :------------------------- | :-------------------------------- | :------------------------------------------------- |
| `name`                     | `string`                          | Nome do slash command.                             |
| `description`              | `string`                          | Descrição exibida no Discord.                      |
| `options`                  | `ApplicationCommandOptionData[]`  | Argumentos do comando.                             |
| `defaultMemberPermissions` | `PermissionResolvable`            | Permissões necessárias para ver e usar o comando.  |
| `cooldown`                 | `number`                          | Tempo de espera entre usos, em segundos.           |
| `execute`                  | `(client, interaction) => Promise<void>` | O que o comando faz.                        |

Erros dentro de `execute` são capturados e logados, e o usuário recebe uma mensagem amigável.

</details>

<br />

## 🎧 Criando eventos

Crie um arquivo em `src/events/`. Os parâmetros são tipados a partir do nome do evento:

```ts
// src/events/guild/memberAdd.ts
import { Events } from "discord.js";
import type { Event } from "@/core/types/event";

export default {
  name: Events.GuildMemberAdd,
  execute: async (client, member) => {
    // member já é tipado como GuildMember ✨
  },
} satisfies Event<Events.GuildMemberAdd>;
```

> [!NOTE]
> Eventos que dependem de intents privilegiadas (como `GuildMembers`) exigem adicionar o intent em [`src/core/classes/Instance.ts`](src/core/classes/Instance.ts) **e** ativá-lo no Developer Portal.

<details>
<summary><b>🧭 Rotas para botões e menus</b></summary>
<br />

Para interações de componentes, adicione `routes` ao `execute`. O handler só será chamado quando o `customId` começar com uma dessas rotas (antes do `:`):

```ts
const execute: Event<Events.InteractionCreate>["execute"] = async (client, interaction) => {
  if (!interaction.isButton()) return;
  const [, id] = interaction.customId.split(":"); // "confirmar:123" → "123"
  // ...
};
execute.routes = ["confirmar"];

export default { name: Events.InteractionCreate, execute } satisfies Event<Events.InteractionCreate>;
```

</details>

<br />

## 📁 Estrutura

```text
src/
├── 💬 commands/       Slash commands (um arquivo por comando)
├── 🎧 events/         Eventos do client (um arquivo por handler)
├── 🧩 instances/      Configuração das instâncias (modo múltiplo)
├── 🗄️ database/       Conexão, models e migrations
├── ⚙️ core/           Client, Handler, Instance e carregador de config
├── 🛠️ utils/          Logger
└── 🚪 index.ts        Ponto de entrada
```

<br />

## 📜 Scripts

| Comando             | O que faz                          |
| :------------------ | :--------------------------------- |
| `npm run dev`       | Roda com hot reload (tsx)          |
| `npm run build`     | Compila para `dist/`               |
| `npm start`         | Roda a versão compilada            |
| `npm test`          | Typecheck + testes                 |
| `npm run lint`      | Verifica o código com ESLint       |
| `npm run lint:fix`  | Corrige o que dá automaticamente   |

<br />

## 🤝 Contribuindo

Contribuições são bem-vindas! Antes de abrir um PR:

```bash
npm test && npm run lint
```

<br />

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE) para mais detalhes.

<br />

<div align="center">

Feito com 💜 e TypeScript

</div>
