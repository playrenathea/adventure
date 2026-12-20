import unittest
from adventure.battle_adapter import WITCH, plain, battle, detail

class ResolutionEvidenceTest(unittest.TestCase):
    def test_actual_law_source_and_status(self):
        arena, totals = battle([plain("A", 4)], [WITCH])
        result = detail(arena, totals)
        self.assertEqual(result["active_law"], {"side": 1, "index": 0, "text": "LAW: Raw Power semua kartu menjadi 1."})
        self.assertEqual(result["teams"][0][0]["status"], "Silenced")
        self.assertEqual(result["teams"][0][0]["raw"], 1)
        self.assertEqual(result["totals"], totals)

    def test_no_law_or_multiple_laws(self):
        for player, enemy in [([plain("A", 3)], [plain("B", 3)]), ([WITCH], [WITCH])]:
            arena, totals = battle(player, enemy)
            self.assertIsNone(detail(arena, totals)["active_law"])

    def test_draw_and_protect(self):
        arena, totals = battle([plain("A", 3)], [plain("B", 3)], potions=[("Protect", (0, 0)), ("Silence", (0, 0))])
        result = detail(arena, totals)
        self.assertEqual(result["outcome"], "DRAW")
        self.assertEqual(result["teams"][0][0]["status"], "Protected")
