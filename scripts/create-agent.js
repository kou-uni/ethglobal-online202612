// Creates a second testnet account for the outside agent, funded by the owner.
// Writes AGENT_ID / AGENT_KEY to .env. Never prints the key.
import fs from "node:fs";
import { Client, AccountCreateTransaction, Hbar, PrivateKey } from "@hashgraph/sdk";

const { OWNER_ID, OWNER_KEY } = process.env;
if (!OWNER_ID || !OWNER_KEY) throw new Error("Put OWNER_ID and OWNER_KEY (DER hex from Hedera Portal) in .env first");
const ENV = new URL("../.env", import.meta.url).pathname;
if (/^AGENT_ID=/m.test(fs.readFileSync(ENV, "utf8"))) { console.log("AGENT_ID already in .env"); process.exit(0); }

const ownerKey = OWNER_KEY.startsWith("0x") ? PrivateKey.fromStringECDSA(OWNER_KEY) : PrivateKey.fromStringDer(OWNER_KEY);
const client = Client.forTestnet().setOperator(OWNER_ID, ownerKey);
const key = PrivateKey.generateED25519();
const tx = await new AccountCreateTransaction().setKey(key.publicKey).setInitialBalance(new Hbar(20)).execute(client);
const { accountId } = await tx.getReceipt(client);
client.close();
fs.appendFileSync(ENV, `AGENT_ID=${accountId}\nAGENT_KEY=${key.toStringDer()}\n`);
console.log(`agent account ${accountId} created with 20 HBAR (key saved to .env)`);
