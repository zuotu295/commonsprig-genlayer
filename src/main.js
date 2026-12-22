import { $, read, account, send, short, explorer, message } from './port.js';
import evidence from '../evidence.json';

const names = ['Vegetable garden', 'Book exchange', 'Park benches'];
const codes = ['garden', 'books', 'benches'];
const icons = ['✳', '▤', '⌑'];
const approvals = (mask) => names.filter((_, i) => mask[i] === '1').join(', ') || 'No approvals';
let number = Number(new URLSearchParams(location.search).get('round')) || 1;
let data;
let request = 0;
let ready = false;
function element(type, text, parent) {
  const item = document.createElement(type);
  item.textContent = text;
  parent.append(item);
  return item;
}
function display() {
  $('#projects').replaceChildren();
  $('#members').replaceChildren();
  $('#heading').textContent = 'Round ' + number;
  $('#phase').textContent = data?.state || 'Assembly';
  $('#voting').hidden = true;
  if (!data) return;
  const { seats, ballots, costs, allocation } = data;
  for (const [i, name] of names.entries()) {
    const grant = allocation?.funded.find((row) => row.project === codes[i]);
    const card = element('article', '', $('#projects'));
    element('span', icons[i], card);
    element('small', allocation ? (grant ? 'Funded' : 'Unfunded') : 'Under review', card);
    element('h3', name, card);
    element(
      'p',
      costs[i] +
        ' credits · ' +
        ballots.filter((b) => b?.signed && b.mask[i] === '1').length +
        ' supporters',
      card,
    );
    if (allocation) {
      const backing = grant
        ? grant.charges
        : allocation.remaining.map((funds, seat) => (ballots[seat].mask[i] === '1' ? funds : 0));
      const track = element('div', '', card);
      track.className = 'budget-track';
      for (const amount of backing)
        element('span', '', track).style.width = (100 * amount) / costs[i] + '%';
      const available = backing.reduce((a, b) => a + b, 0);
      const note = grant
        ? 'Seat contributions  ' + grant.charges.join('  /  ')
        : 'Supporters have ' + available + ' left · short by ' + (costs[i] - available);
      element('div', note, card);
    }
  }
  for (const [i, seat] of seats.entries()) {
    const ballot = ballots[i];
    const member = element('details', '', $('#members'));
    const summary = element('summary', '', member);
    element('strong', i + 1 + ' · ' + short(seat), summary);
    element('span', ballot ? approvals(ballot.mask) : 'No ballot', summary);
    element(
      'small',
      allocation ? allocation.remaining[i] + ' left' : ballot?.signed ? 'Confirmed' : 'Waiting',
      summary,
    );
    element('code', seat, member);
    if (ballot) element('p', ballot.note, member);
  }
  const index = seats.findIndex((seat) => seat.toLowerCase() === account.toLowerCase());
  const mine = ballots[index];
  if (!ready || index < 0 || mine?.signed || data.state !== 'OPEN') return;
  $('#voting').hidden = false;
  $('#note').value = mine?.note || '';
  $('#confirm').hidden = !mine;
  $('#review').textContent = mine ? 'Validator reading · ' + approvals(mine.mask) : '';
  $('#confirm').onclick = () => send('confirm', [number, mine.mask]);
}
async function load(id) {
  const token = ++request;
  ready = false;
  number = id;
  $('#number').value = id;
  history.replaceState(null, '', '?round=' + number + location.hash);
  data = evidence.reads.find((row) => row.args[0] === number)?.value;
  $('#sync').textContent = (data ? 'Read-only snapshot · ' : '') + 'Checking Studionet…';
  display();
  try {
    const result = await read('get_round', id);
    if (token !== request) return;
    ready = true;
    data = result;
    $('#sync').textContent = data
      ? 'Finalized on GenLayer · ' +
        data.ballots.filter((b) => b?.signed).length +
        ' of 3 confirmed'
      : 'Round not found.';
    display();
  } catch {
    if (token === request)
      $('#sync').textContent =
        (data ? 'Read-only snapshot. ' : '') + 'Live data unavailable. Select Open to retry.';
  }
}
$('#note').oninput = () => {
  $('#confirm').hidden = true;
  $('#review').textContent = 'Submit the revised text for a new reading.';
};
$('#vote').onsubmit = (e) => {
  e.preventDefault();
  send('propose', [number, $('#note').value]);
};
$('#find').onsubmit = (e) => {
  e.preventDefault();
  load(Number($('#number').value));
};
$('#last').onclick = async () => {
  try {
    await load(await read('latest'));
  } catch (err) {
    message(err.message);
  }
};
$('#start').onclick = () => (account ? $('#create').showModal() : $('#wallet').click());
$('#new').onsubmit = (e) => {
  e.preventDefault();
  const values = new FormData(e.target);
  $('#create').close();
  send('convene', [
    values.get('second'),
    values.get('third'),
    ...codes.map((c) => Number(values.get(c))),
  ]);
};
for (const [name, tx] of Object.entries(evidence.transactions)) {
  const link = element('a', name + ' · ' + tx.execution + ' ↗', $('#receipts'));
  link.href = explorer + 'tx/' + tx.hash;
}
window.addEventListener('walletchange', () => load(number));
window.addEventListener('settled', async ({ detail }) => {
  if (detail.ok && detail.functionName === 'convene') {
    try {
      const latest = await read('latest');
      const targets = [detail.actor, ...detail.args.slice(0, 2)].join().toLowerCase();
      for (let id = latest; id > Math.max(0, latest - 6); id--) {
        const room = await read('get_round', id);
        if (
          room.seats.join().toLowerCase() === targets &&
          room.costs.join() === detail.args.slice(2).join()
        ) {
          await load(id);
          $('#round').scrollIntoView();
          return;
        }
      }
    } catch {}
    message('Round created. Use Latest to find it and check seats before voting.');
    return;
  }
  load(number);
});
load(number);
