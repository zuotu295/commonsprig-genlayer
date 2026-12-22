import { createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';
import { transactionsStatusNumberToName, TransactionHashVariant } from 'genlayer-js/types';
import { ensureStudionet, watchInjectedProviders } from './wallet-discovery.js';
import { feeOptions } from './fees.js';
import evidence from '../evidence.json';

export const $ = (selector) => document.querySelector(selector);
export const short = (value) => (value ? value.slice(0, 6) + '…' + value.slice(-4) : '—');
export const explorer = 'https://explorer-studio.genlayer.com/';
const network = createClient({ chain: studionet });
const address = evidence.address;
const providers = new Map();
const wallet = $('#wallet');
const dialog = $('#providers');
const journal = $('#status');
let provider;
export let account = '';
const storageKey = address + '/pending';
let pending;
let context;
try {
  pending = localStorage.getItem(storageKey);
  context = JSON.parse(localStorage.getItem(storageKey + '/context'));
} catch {}
let busy = false;

export async function read(functionName, ...args) {
  let timer;
  try {
    const raw = await Promise.race([
      network.readContract({
        address,
        functionName,
        args,
        transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
      }),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('Studionet took too long. Retry the live read.')),
          18000,
        );
      }),
    ]);
    return JSON.parse(raw);
  } finally {
    clearTimeout(timer);
  }
}
export function message(text, hash) {
  journal.hidden = false;
  journal.textContent = text + ' ';
  if (hash) {
    const link = document.createElement('a');
    link.href = explorer + 'tx/' + hash;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Receipt ↗';
    journal.append(link);
  }
}
function update(accounts) {
  account = accounts[0] || '';
  wallet.textContent = account ? short(account) + ' ▾' : wallet.dataset.label;
  window.dispatchEvent(new Event('walletchange'));
}
function detach() {
  provider?.removeListener?.('accountsChanged', update);
  provider?.removeListener?.('chainChanged', networkChanged);
  provider = undefined;
  update([]);
}
function networkChanged(id) {
  if (Number(id) !== 61999) {
    detach();
    message('Network changed. Reconnect on Stable Studionet.');
  }
}
watchInjectedProviders(({ name, provider }) => {
  if (provider.isOkxWallet || provider.isOKExWallet || /okx/i.test(name)) name = 'OKX Wallet';
  if (!providers.has(name.toLowerCase())) providers.set(name.toLowerCase(), { name, provider });
});
wallet.onclick = () => {
  const list = $('#choices');
  list.replaceChildren();
  if (account) {
    list.textContent = account;
    const disconnect = document.createElement('button');
    disconnect.textContent = 'Disconnect';
    disconnect.onclick = () => {
      detach();
      dialog.close();
    };
    list.append(disconnect);
  }
  for (const item of providers.values()) {
    const button = document.createElement('button');
    button.textContent = item.name;
    button.onclick = async () => {
      dialog.close();
      try {
        await item.provider.request({ method: 'eth_requestAccounts' });
        await ensureStudionet(item.provider);
        detach();
        provider = item.provider;
        provider.on?.('accountsChanged', update);
        provider.on?.('chainChanged', networkChanged);
        update(await provider.request({ method: 'eth_accounts' }));
      } catch (err) {
        message(err.shortMessage || err.message);
      }
    };
    list.append(button);
  }
  if (!providers.size)
    list.textContent =
      'No browser wallet found. Open this page with a compatible wallet extension enabled.';
  dialog.showModal();
};
export async function send(functionName, args) {
  if (busy || pending) return message('Another transaction is in progress.', pending);
  if (!account) return wallet.click();
  const actor = account;
  busy = true;
  try {
    await ensureStudionet(provider);
    const client = createClient({ chain: studionet, account: actor, provider });
    message('Preparing ' + functionName + ' on Stable Studionet…');
    const fees = await feeOptions(client);
    if (actor !== account) throw new Error('Wallet changed. Review the action again.');
    message('Confirm in your wallet…');
    pending = await client.writeContract({
      address,
      functionName,
      args,
      leaderOnly: false,
      value: 0n,
      fees,
    });
    context = { functionName, actor, args: functionName === 'convene' ? args : [] };
    try {
      localStorage.setItem(storageKey, pending);
      localStorage.setItem(storageKey + '/context', JSON.stringify(context));
    } catch {}
    message('Submitted. Waiting for consensus…', pending);
    void track();
  } catch (err) {
    message(err.shortMessage || err.message);
  } finally {
    busy = false;
  }
}
async function track() {
  if (!pending) return;
  try {
    const tx = await network.getTransaction({ hash: pending });
    const state = tx.status_name || tx.statusName || transactionsStatusNumberToName[tx.status];
    const leader = tx.consensus_data?.leader_receipt?.find((item) => item.mode === 'leader');
    if (state === 'CANCELED' || (state === 'FINALIZED' && leader)) {
      const ok = state === 'FINALIZED' && leader.execution_result === 'SUCCESS';
      message(
        ok ? 'Finalized · success' : 'Rejected · ' + (leader?.result?.payload || state),
        pending,
      );
      pending = null;
      try {
        localStorage.removeItem(storageKey);
        localStorage.removeItem(storageKey + '/context');
      } catch {}
      window.dispatchEvent(new CustomEvent('settled', { detail: { ...context, ok } }));
      return;
    }
    message('Waiting for finality · ' + (state || 'submitted'), pending);
  } catch {
    message('Reconnecting to Studionet…', pending);
  }
  setTimeout(track, 5000);
}
$('#contract').href = explorer + 'address/' + address;
void track();
