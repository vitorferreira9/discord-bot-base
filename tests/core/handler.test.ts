import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { EventEmitter } from "events";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { GatewayIntentBits } from "discord.js";
import { CustomClient } from "@/core/types/client";
import { Handler } from "@/core/classes/Handler";

const EVENTS = 15;
let dir: string;

before(() => {
  dir = mkdtempSync(join(tmpdir(), "handler-test-"));
  mkdirSync(join(dir, "sub"));
  for (let i = 0; i < EVENTS; i++) {
    const folder = i % 2 === 0 ? dir : join(dir, "sub");
    writeFileSync(
      join(folder, `event${i}.js`),
      `module.exports = { name: "interactionCreate", execute: (client, payload) => { payload.calls.push(${i}); ${i === 3 ? 'throw new Error("falha isolada");' : ""} } };`,
    );
  }
  const routed = (route: string) =>
    `const execute = (client, payload) => { payload.calls.push("${route}"); }; execute.routes = ["${route}"]; module.exports = { name: "interactionCreate", execute };`;
  mkdirSync(join(dir, "routed"));
  writeFileSync(join(dir, "routed", "a.js"), routed("rota_a"));
  writeFileSync(join(dir, "routed", "b.js"), routed("rota_b"));
  writeFileSync(join(dir, "ready.js"), `module.exports = { name: "clientReady", once: true, execute: (client, payload) => { payload.calls.push("ready"); } };`);
});

after(() => rmSync(dir, { recursive: true, force: true }));

describe("Handler.loadEvents", () => {
  it("registra um único listener por evento e repassa para todos os handlers", async () => {
    const client = new CustomClient({ intents: [GatewayIntentBits.Guilds] }, { token: "teste" }, "teste");
    await new Handler(client, dir, dir).loadEvents();

    assert.equal(client.listenerCount("interactionCreate"), 1);
    assert.equal(client.listenerCount("clientReady"), 1);

    const emitter: EventEmitter = client;
    const payload = { calls: [] as Array<number | string> };
    emitter.emit("interactionCreate", payload);
    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual([...payload.calls].sort((a, b) => Number(a) - Number(b)), Array.from({ length: EVENTS }, (_, i) => i));

    const routedPayload = { customId: "rota_b:123", calls: [] as Array<number | string> };
    emitter.emit("interactionCreate", routedPayload);
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(routedPayload.calls.includes("rota_b"), "evento com rota correspondente roda");
    assert.ok(!routedPayload.calls.includes("rota_a"), "evento de outra rota não roda");
    assert.equal(routedPayload.calls.length, EVENTS + 1, "eventos sem rota continuam recebendo tudo");

    emitter.emit("clientReady", payload);
    emitter.emit("clientReady", payload);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(payload.calls.filter((c) => c === "ready").length, 1, "evento once roda uma vez");

    await client.destroy();
  });
});

describe("CustomClient.consumeCooldown", () => {
  it("bloqueia o segundo uso dentro do cooldown", () => {
    const client = new CustomClient({ intents: [] }, { token: "teste" }, "teste");
    const command = { name: "ping", description: "", cooldown: 5, execute: async () => {} };

    assert.equal(client.consumeCooldown("u1", command), 0);
    assert.ok(client.consumeCooldown("u1", command) > 0);
    assert.equal(client.consumeCooldown("u2", command), 0, "cooldown é por usuário");
  });
});
