// Payment check against the Hedera testnet Mirror Node (no API key needed).
const MIRROR = process.env.MIRROR_URL || "https://testnet.mirrornode.hedera.com";

// "0.0.123@1700000000.123456789" -> "0.0.123-1700000000-123456789"
export const toMirrorId = (txId) => {
  const [acct, ts] = txId.split("@");
  if (!acct || !ts) throw new Error("bad transaction id");
  return `${acct}-${ts.replace(".", "-")}`;
};

export const hashscan = (txId) => `https://hashscan.io/testnet/transaction/${encodeURIComponent(txId)}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Returns { ok, reason, amount }. The mirror node lags a few seconds behind consensus, so retry.
export async function verifyPayment({ txId, payTo, minTinybar, memo }) {
  const url = `${MIRROR}/api/v1/transactions/${toMirrorId(txId)}`;
  for (let i = 0; i < 12; i++) {
    const res = await fetch(url);
    if (res.ok) {
      const tx = (await res.json()).transactions?.[0];
      if (!tx) break;
      if (tx.result !== "SUCCESS") return { ok: false, reason: `transaction ${tx.result}` };
      const gotMemo = Buffer.from(tx.memo_base64 || "", "base64").toString("utf8");
      if (gotMemo !== memo) return { ok: false, reason: "memo does not match this request" };
      const paid = (tx.transfers || []).filter((t) => t.account === payTo).reduce((s, t) => s + t.amount, 0);
      if (paid < minTinybar) return { ok: false, reason: `paid ${paid} tinybar, price is ${minTinybar}` };
      return { ok: true, amount: paid };
    }
    await sleep(1500);
  }
  return { ok: false, reason: "transaction not found on mirror node" };
}

export async function balanceTinybar(accountId) {
  const res = await fetch(`${MIRROR}/api/v1/balances?account.id=${accountId}`);
  if (!res.ok) return null;
  return (await res.json()).balances?.[0]?.balance ?? null;
}
