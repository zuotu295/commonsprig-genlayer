"""Offline rule tests. The GenVM boundary is stubbed only for these tests."""
import json
import sys
import unittest
from types import SimpleNamespace as Namespace
from unittest.mock import patch

vm = Namespace(UserError=ValueError)
gl = Namespace(Contract=object, public=Namespace(write=lambda f: f, view=lambda f: f),
               message=Namespace(sender_address="0x01"), vm=vm,
               nondet=Namespace(), eq_principle=Namespace(strict_eq=lambda f: f()))
sdk = Namespace(gl=gl, u256=int, Address=str, TreeMap=dict)
with patch.dict(sys.modules, {"genlayer": sdk}):
    from contracts import main as contract


from itertools import product


class Assembly(unittest.TestCase):
    def test_budget_invariants(self):
        for masks in product([format(i, '03b') for i in range(8)], repeat=3):
            for costs in [[1, 1, 1], [15, 9, 20], [36, 12, 13]]:
                out = contract.allocate([dict(mask=m) for m in masks], costs)
                balances = [12]*3
                for item in out['funded']:
                    self.assertEqual(sum(item['charges']), item['cost'])
                    code = contract.PROJECTS.index(item['project'])
                    for i, cost in enumerate(item['charges']):
                        if cost:
                            self.assertEqual(masks[i][code], '1')
                        balances[i] -= cost
                        self.assertGreaterEqual(balances[i], 0)
                self.assertEqual(out['remaining'], balances)

    def test_tie_order(self):
        result = contract.allocate([dict(mask='111')]*3, [20, 20, 20])
        self.assertEqual(result['funded'], [dict(project='garden', cost=20, charges=[7,7,6])])

    def test_malformed_reading(self):
        gl.nondet.exec_prompt = lambda *a, **kw: dict(garden=True, books=0, benches=1)
        with self.assertRaises(ValueError):
            contract.interpret('Uncertain vote')

    def test_abstentions_and_stale_confirmation(self):
        c = contract.CommonSprig()
        c.rounds = {}
        gl.message.sender_address = '0x01'
        c.convene('0x02', '0x03', 5, 6, 7)
        gl.nondet.exec_prompt = lambda *a, **kw: dict(garden=0, books=0, benches=0)
        for sender in ['0x01', '0x02', '0x03']:
            gl.message.sender_address = sender
            c.propose(1, 'I abstain.')
            with self.assertRaisesRegex(ValueError, 'Review'):
                c.confirm(1, '100')
            c.confirm(1, '000')
        self.assertEqual(json.loads(c.get_round(1))['state'], 'UNALLOCATED')
