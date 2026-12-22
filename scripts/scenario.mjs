import assert from 'node:assert/strict';
export function scenario(accounts, send, read) {
  send('deploy', 0, 'deploy', []);
  send('open', 0, 'convene', [accounts[1], accounts[2], 15, 9, 20]);
  send('outsider', 3, 'propose', [1, 'Fund the garden.'], 'Open round membership required');
  send('chair', 0, 'propose', [
    1,
    'Fund the vegetable garden and the book exchange. I oppose funding benches.',
  ]);
  send('stale', 0, 'confirm', [1, '111'], 'Review current ballot first');
  send('chairSigns', 0, 'confirm', [1, '110']);
  send('duplicate', 0, 'confirm', [1, '110'], 'Ballot already confirmed');
  send('member', 1, 'propose', [1, 'I vote to fund only the vegetable garden.']);
  send('memberSigns', 1, 'confirm', [1, '100']);
  send('finalMember', 2, 'propose', [
    1,
    'Fund the free book exchange and the public benches. Do not fund the garden.',
  ]);
  send('close', 2, 'confirm', [1, '011']);
  send('anotherRound', 1, 'convene', [accounts[2], accounts[0], 8, 10, 15]);
  send('abstain', 2, 'propose', [2, 'I abstain on all three projects. I support no spending.']);
  send('abstainSigns', 2, 'confirm', [2, '000']);
  send('booksOnly', 1, 'propose', [2, 'I approve funding only the free book exchange.']);
  send('booksSign', 1, 'confirm', [2, '010']);
  send('benchesOnly', 0, 'propose', [2, 'I approve funding only the public benches.']);
  send('benchesSign', 0, 'confirm', [2, '001']);
  read('get_round', 1);
  read('get_round', 2);
}
export function check({ reads, transactions }) {
  const [first, next] = reads.map((r) => r.value);
  assert.equal(first.state, 'FUNDED');
  assert.deepEqual(first.allocation.unfunded, ['benches']);
  assert.deepEqual(
    first.allocation.funded.map((x) => x.project),
    ['books', 'garden'],
  );
  assert.equal(
    first.allocation.remaining.reduce((a, b) => a + b),
    12,
  );
  for (const [index, key] of ['chair', 'member', 'finalMember'].entries()) {
    assert.equal(first.ballots[index].mask, transactions[key].observations[0]);
  }
  assert.equal(next.state, 'FUNDED');
  assert.deepEqual(next.allocation.funded, [{ project: 'books', cost: 10, charges: [10, 0, 0] }]);
  assert.deepEqual(next.allocation.unfunded, ['garden', 'benches']);
  assert.deepEqual(next.allocation.remaining, [2, 12, 12]);
  assert.equal(transactions.booksOnly.observations[0], '010');
  assert.equal(transactions.benchesOnly.observations[0], '001');
  assert.equal(next.ballots[1].mask, '000');
  assert.equal(transactions.abstain.observations[0], '000');
}
