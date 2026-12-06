// 1) makes the owner's profile key (kept only in .env), 2) seals profile.example.json with it.
// Never prints the key.
import fs from "node:fs";
import crypto from "node:crypto";
import { sealProfile } from "../src/vault.js";

const ROOT = new URL("..", import.meta.url).pathname;
const ENV = `${ROOT}.env`;
let env = fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8") : "";
if (!/^PROFILE_KEY=/m.test(env)) {
  env += `${env && !env.endsWith("\n") ? "\n" : ""}PROFILE_KEY=${crypto.randomBytes(32).toString("hex")}\n`;
  fs.writeFileSync(ENV, env, { mode: 0o600 });
  console.log("PROFILE_KEY created in .env");
}
const key = env.match(/^PROFILE_KEY=(\w+)/m)[1];
const plain = JSON.parse(fs.readFileSync(`${ROOT}profile.example.json`, "utf8"));
fs.mkdirSync(`${ROOT}data`, { recursive: true });
fs.writeFileSync(`${ROOT}data/profile.sealed.json`, JSON.stringify(sealProfile(plain, key), null, 2));
console.log(`sealed ${Object.keys(plain).length} topics -> data/profile.sealed.json`);
