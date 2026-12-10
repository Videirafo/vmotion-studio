import unittest
from fleet_report import render
class TestReport(unittest.TestCase):
    def test_escapes_untrusted_identifiers(self):
        html=render({"candidate":"<script>alert(1)</script>","eligible":["<script>"],"excluded":[],"task":"render"})
        self.assertNotIn("<script>",html)
        self.assertIn("&lt;script&gt;",html)
        self.assertIn("Execução automática: desativada",html)
    def test_empty(self):
        html=render({"candidate":None,"eligible":[],"excluded":[],"task":"rag"})
        self.assertIn("Nenhum dispositivo elegível",html)
        self.assertIn("Sem observações",html)
if __name__=="__main__":unittest.main()
