# CommonSprig

[Launch CommonSprig](https://zuotu295.github.io/commonsprig-genlayer/) · [Contract](https://explorer-studio.genlayer.com/address/0x626296a1d9452e11a8f25959845B87268F5d6D35) · [Receipts](EVIDENCE.md) · [Source](contracts/main.py)

Three neighbors decide how to spend a shared 36-credit budget. Each has twelve credits. A chair cannot translate someone else's words into votes or charge opponents for a project.

## Hold an assembly

Open round 1 and expand a member to see their public ballot. To run your own assembly, connect a wallet, select **Start a round**, enter two other distinct addresses and set three costs (1–36). Share the round URL. Each seated member writes a funding statement, inspects the proposed approvals and confirms or revises. The third confirmation spends the budget atomically.

Validators interpret untrusted prose independently. Only unconditional, explicit support counts. Negations, ambiguous and conditional statements are excluded. Strict equivalence requires the same three decisions in garden, book exchange, benches order. The contract saves the reading. Only the voter can confirm the current mask, freezing the ballot. Confirmations bind the mask, not a hash of the prose. An edit with the same approvals has the same financial effect.

For each remaining proposal the contract finds the smallest integer cap under which its supporters can meet the cost. The lowest cap wins, with project order breaking ties. Supporters pay one credit each per pass in seat order until paid. The process repeats with remaining balances. A proposal with insufficient backing cannot spend other members' uncommitted credits. A round with no affordable proposals ends as `UNALLOCATED`.

- `convene(second, third, 15, 9, 20)` fixes costs and seats. The caller takes seat one.
- `propose(1, "Fund the vegetable garden and the book exchange. I oppose funding benches.")` produces a reviewable ballot. `confirm(1, "110")` signs that specific reading.
- `get_round(1)` returns the members, ballots and final ledger as JSON. `latest()` returns the newest round number.

All notes are public. Never include personal or sensitive information. Members can stall a round by declining to sign. The model may misread a ballot, so check it before confirming. Membership is by address. Credits have no cash value.

## Studionet example

Round 1 rejected an outsider, stale approval mask and duplicate signature. Three independent approvals (110, 100, 011) funded books with [5,0,4] and the garden with [7,8,0]. Benches could not collect 20 credits. Balances ended at [0,4,8]. Round 2 includes a confirmed abstention (000) through the browser. Only the book exchange received funding. The sole benches supporter had 12 credits against a cost of 15.

Stable Studionet · chain 61999 · `https://studio.genlayer.com/api`
Contract `0x626296a1d9452e11a8f25959845B87268F5d6D35`

From the repository root with Node 24 and Python 3.12, run the offline rules and read the deployed state.

```sh
npm ci
npm test
node --input-type=module <<'JS'
import { read } from './scripts/studionet.mjs';
console.log(await read('0x626296a1d9452e11a8f25959845B87268F5d6D35', 'get_round', [1]));
JS
npm run verify
```

Run `npm run dev` locally or `npm run build` for relative-path static hosting. A public visitor can inspect recorded results without connecting. A labeled preview remains available if RPC reads fail. Live actions use an injected EIP-1193 wallet on chain 61999. A pending hash survives a normal reload. Wait for final execution and readback before acting again. The browser example used a dedicated injected signer on a local production build with real Studionet transactions. It does not certify individual wallet extensions.

## Reproducibility

The [scenario](scripts/scenario.mjs) contains the ordered calls, signers and business assertions. Local unit tests stub the GenVM boundary to isolate rules. The read-only verifier checks the actual network, source bytes, sender, target, decoded arguments, final status, execution result, expected errors, majority decision, votes, equivalence outputs and finalized state against [the recorded evidence](evidence.json). A missing deployment or lost history after a network reset will fail verification.

Reproduce [GenVM lint](LINT.json) using the SDK dependency pinned on the first line of the contract.

```sh
python -m pip install genvm-linter==0.11.0
GENVM_VERSION=v0.2.16 genvm-lint check contracts/main.py --json
sha256sum contracts/main.py
```

For a separate deployment only, work in a disposable checkout and move `evidence.json` aside first. Run `RUN_FILE=/tmp/CommonSprig-fresh.keys STUDIONET_FAUCET=1 npm run accept` with a fresh private checkpoint path. This creates test accounts, requests test units and submits the scenario. Protect the checkpoint outside Git. Reuse it to resume an interrupted run, then securely remove it. The verifier requires no keys.
