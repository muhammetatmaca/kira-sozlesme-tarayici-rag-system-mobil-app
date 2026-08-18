# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_4_notification.pdf_generation ("WeasyPrint / ReportLab async task")

import io
from typing import Any, Dict, List
from jinja2 import Template
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from app.schemas.clause_analysis import ClauseAnalysis

HTML_REPORT_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>KiraAI Sözleşme Analiz Raporu</title>
<style>
  body { font-family: 'Helvetica', sans-serif; margin: 40px; color: #1e1e1e; }
  h1 { color: #0284c7; }
  .score-box { background: #f0fdf4; border: 1px solid #86efac; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
  .clause-card { border: 1px solid #e5e7eb; border-radius: 6px; padding: 15px; margin-bottom: 15px; }
  .critical { border-left: 4px solid #ef4444; background: #fef2f2; }
  .warning { border-left: 4px solid #f59e0b; background: #fffbeb; }
  .safe { border-left: 4px solid #22c55e; background: #f0fdf4; }
</style>
</head>
<body>
  <h1>KiraAI Hukuki Sözleşme Analiz Raporu</h1>
  <div class="score-box">
    <h2>Genel Risk Puanı: {{ risk_score }}/100 - {{ risk_level|upper }}</h2>
  </div>
  <h3>Madde Analizleri</h3>
  {% for clause in clauses %}
    <div class="clause-card {{ clause.risk_level }}">
      <h4>Madde {{ clause.clause_id }} [Risk: {{ clause.risk_level }} - Puan: {{ clause.risk_score }}]</h4>
      <p><strong>Açıklama:</strong> {{ clause.plain_language_explanation }}</p>
      {% if clause.suggested_revision %}
        <p><strong>Önerilen Revizyon:</strong> <em>{{ clause.suggested_revision }}</em></p>
      {% endif %}
    </div>
  {% endfor %}
</body>
</html>
"""


class PDFReportGenerator:
    """Async PDF report generator for contract analysis results.
    Ref: architecture.data_flow_analysis.step_4_notification.pdf_generation
    """

    @staticmethod
    def generate_pdf_report(
        risk_score: int,
        risk_level: str,
        clauses: List[Dict[str, Any]],
    ) -> bytes:
        """Generates PDF binary stream."""
        try:
            from weasyprint import HTML
            template = Template(HTML_REPORT_TEMPLATE)
            rendered_html = template.render(
                risk_score=risk_score,
                risk_level=risk_level,
                clauses=clauses,
            )
            return HTML(string=rendered_html).write_pdf()
        except Exception:
            # Fallback to ReportLab canvas if WeasyPrint native libs missing
            buffer = io.BytesIO()
            p = canvas.Canvas(buffer, pagesize=letter)
            p.drawString(50, 750, "KiraAI Hukuki Sozlesme Analiz Raporu")
            p.drawString(50, 720, f"Genel Risk Puani: {risk_score}/100 - {risk_level.upper()}")
            y = 680
            for idx, c in enumerate(clauses[:10]):
                p.drawString(50, y, f"Madde {c.get('clause_id', idx+1)}: Risk={c.get('risk_level', 'safe')}")
                y -= 25
            p.showPage()
            p.save()
            return buffer.getvalue()


pdf_generator = PDFReportGenerator()
