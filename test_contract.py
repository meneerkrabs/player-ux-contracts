import json
import unittest
from pathlib import Path
from dataclasses import fields


class Contract(unittest.TestCase):
    def test_bindings(self):
        from generated import player as ux
        spec = json.loads(Path('contract.json').read_text())
        self.assertEqual(ux.VERSION, 1)
        for name, values in spec['enums'].items():
            self.assertEqual([v.value for v in getattr(ux, name)], values)
        for name, record in spec['records'].items():
            self.assertEqual([f.name for f in fields(getattr(ux, name))], list(record))

    def test_controls(self):
        spec = json.loads(Path('contract.json').read_text())
        enums = spec['enums']
        self.assertEqual(set(spec['placement']), set(enums['Action']))
        self.assertTrue(set(spec['placement'].values()) <= set(enums['Surface']))
        for device in ('keyboard', 'remote'):
            bindings = spec['defaults'][device]
            self.assertEqual(bindings['left'], 'seek_back')
            self.assertTrue(set(bindings.values()) <= set(enums['Action']))
