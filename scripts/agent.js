// An outside agent that wants one fact about the owner.
// usage: node scripts/agent.js "<agent name>" <topic>
import { Client, TransferTransaction, Hbar, HbarUnit, PrivateKey } from "@hashgraph/sdk";

const [agent = "Trip Planner", topic = "travel"] = process.argv.slice(2);
const GATE = process.env.GATE_URL || "http://127.0.0.1:8811";
const MOCK = process.env.MOCK_PAY === "1";
const say = (m) => console.log(`[${agent}] ${m}`);
const post = async (body) => {
  const r = await fetch(`${GATE}/ask`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { code: r.status, body: await r.json() };
};

async function pay({ payTo, priceTinybar, memo }) {
  if (MOCK) return `mock-${Date.now()}`;
  const client = Client.forTestnet().setOperator(process.env.AGENT_ID, PrivateKey.fromStringDer(process.env.AGENT_KEY));
  const tx = await new TransferTransaction()
    .addHbarTransfer(process.env.AGENT_ID, Hbar.from(-priceTinybar, HbarUnit.Tinybar))
    .addHbarTransfer(payTo, Hbar.from(priceTinybar, HbarUnit.Tinybar))
    .setTransactionMemo(memo)
    .execute(client);
  const receipt = await tx.getReceipt(client);
  client.close();
  say(`paid on Hedera: ${receipt.status} ${tx.transactionId}`);
  return tx.transactionId.toString();
}

say(`asking the gate about "${topic}"`);
let r = await post({ agent, topic });
if (r.code === 402) {
  say(`price: ${r.body.priceTinybar / 1e8} HBAR -> paying ${r.body.payTo}`);
  const txId = await pay(r.body);
  r = await post({ agent, topic, txId, nonce: r.body.nonce });
}
if (r.code === 202) {
  say("the owner is deciding...");
  const id = r.body.id;
  for (let i = 0; i < 60 && r.body.status === "pending"; i++) {
    await new Promise((s) => setTimeout(s, 2000));
    r = { code: 200, body: await (await fetch(`${GATE}/ask/${id}`)).json() };
  }
}
say(r.body.answer ? `got it: "${r.body.answer}"` : `${r.body.status}${r.body.message ? " — " + r.body.message : ""}${r.body.reason ? " — " + r.body.reason : ""}`);
process.exit(0); // the Hedera SDK keeps sockets open after close()
