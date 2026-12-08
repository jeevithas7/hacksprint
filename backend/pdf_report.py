"""PDF Executive Situational Report Generator using fpdf2."""

from datetime import datetime, timezone
from typing import Any, Dict, List
from fpdf import FPDF
from fpdf.enums import XPos, YPos


def _clean_text(text: Any) -> str:
    """Sanitize string to Latin-1 safe ASCII punctuation for standard PDF fonts."""
    s = str(text or "")
    replacements = {
        "\u2014": "-",
        "\u2013": "-",
        "\u2192": "->",
        "\u2022": "*",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
    }
    for k, v in replacements.items():
        s = s.replace(k, v)
    return s.encode("latin-1", "replace").decode("latin-1")


class FloodReportPDF(FPDF):
    def header(self) -> None:
        self.set_fill_color(12, 35, 64)  # Deep Navy
        self.rect(0, 0, 210, 24, "F")
        self.set_text_color(255, 255, 255)
        self.set_font("Helvetica", "B", 13)
        self.set_xy(10, 6)
        self.cell(0, 6, "AI-Based Flood Intelligence & Early Emergency Response System", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.set_font("Helvetica", "", 9)
        self.set_xy(10, 14)
        self.cell(0, 5, "Executive Situational Assessment, Priority Ranking & Decision-Support Report", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(8)

    def footer(self) -> None:
        self.set_y(-14)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(100, 116, 139)
        self.cell(
            0,
            8,
            f"Decision-Support Prototype Output | Page {self.page_no()}",
            align="C",
        )


def build_flood_pdf_report(
    zones: List[Dict[str, Any]],
    summary: Dict[str, Any],
    alerts: List[Dict[str, Any]],
) -> bytes:
    """Generate a multi-section PDF report and return raw PDF bytes."""
    pdf = FloodReportPDF()
    pdf.set_auto_page_break(auto=True, margin=18)
    pdf.add_page()

    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    # Disclaimer Box
    pdf.set_fill_color(239, 246, 255)
    pdf.set_draw_color(59, 130, 246)
    pdf.set_text_color(30, 58, 138)
    pdf.set_font("Helvetica", "B", 9)
    pdf.set_xy(10, 29)
    pdf.multi_cell(
        190,
        5,
        _clean_text(
            f"DATA & DECISION-SUPPORT NOTICE (Generated {generated_at}): "
            "Monitored zones & ML metrics in this prototype use clearly labeled sample/synthetic data "
            "plus AI simulations. Recommendations are decision-support guidance ONLY and NOT confirmed official emergency orders."
        ),
        border=1,
        fill=True,
    )
    pdf.ln(4)

    # Executive Summary KPIs
    pdf.set_text_color(15, 23, 42)
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "1. Executive Situation Summary", new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    kpis = [
        ("Monitored Areas", str(summary.get("total_monitored_areas", len(zones)))),
        ("High / Severe Risk Zones", str(summary.get("high_risk_areas", 0))),
        ("Population at Risk", f"{summary.get('population_affected', 0):,}"),
        ("Immediate Intervention Zones", str(summary.get("immediate_assistance_areas", 0))),
    ]

    col_w = 47.5
    y_kpi = pdf.get_y()
    for idx, (label, val) in enumerate(kpis):
        x = 10 + idx * col_w
        pdf.set_fill_color(248, 250, 252)
        pdf.set_draw_color(203, 213, 225)
        pdf.rect(x, y_kpi, col_w - 2, 18, "DF")
        pdf.set_xy(x + 2, y_kpi + 2)
        pdf.set_font("Helvetica", "", 8)
        pdf.set_text_color(71, 85, 105)
        pdf.cell(col_w - 6, 5, label, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        pdf.set_xy(x + 2, y_kpi + 8)
        pdf.set_font("Helvetica", "B", 12)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(col_w - 6, 7, val)

    pdf.set_y(y_kpi + 23)

    # Priority Ranking Table
    pdf.set_text_color(15, 23, 42)
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "2. Impact-Based Priority Ranking (All Monitored Zones)", new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    headers = ["Rank", "Zone Name", "Risk Level", "Impact", "Pop. Risk", "Roads", "Tier"]
    widths = [12, 58, 28, 16, 22, 32, 22]

    pdf.set_fill_color(15, 41, 78)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font("Helvetica", "B", 8)
    for h, w in zip(headers, widths):
        pdf.cell(w, 7, h, border=1, fill=True, align="C" if h in ("Rank", "Impact", "Tier") else "L")
    pdf.ln()

    pdf.set_font("Helvetica", "", 8)
    for idx, z in enumerate(zones):
        fill = idx % 2 == 1
        pdf.set_fill_color(241, 245, 249) if fill else pdf.set_fill_color(255, 255, 255)
        pdf.set_text_color(15, 23, 42)

        name_short = _clean_text(z.get("name", ""))[:34]
        row_vals = [
            f"#{z.get('priority_rank', idx + 1)}",
            name_short,
            _clean_text(z.get("risk_level", "")),
            f"{z.get('impact_score', 0):.1f}",
            f"{int(z.get('population_at_risk', 0)):,}",
            _clean_text(z.get("road_accessibility", "")),
            _clean_text(z.get("priority_tier", "")),
        ]
        for val, w, h in zip(row_vals, widths, headers):
            align = "C" if h in ("Rank", "Impact", "Tier") else ("R" if h == "Pop. Risk" else "L")
            pdf.cell(w, 6.5, val, border=1, fill=True, align=align)
        pdf.ln()

    pdf.ln(5)

    # Top Priority Decision-Support Recommendations
    pdf.set_text_color(15, 23, 42)
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 8, "3. Decision-Support Emergency Recommendations (Top 5 Priority Zones)", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font("Helvetica", "I", 8.5)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(0, 5, "Note: Advisory AI recommendations only. Confirm with local emergency operations center.", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(2)

    for z in zones[:5]:
        pdf.set_font("Helvetica", "B", 10)
        pdf.set_text_color(12, 35, 64)
        pdf.cell(
            0,
            6,
            _clean_text(
                f"Priority #{z.get('priority_rank')}: {z.get('name')} | "
                f"{z.get('risk_level')} | Impact {z.get('impact_score')}/100 | "
                f"Pop: {int(z.get('population_at_risk', 0)):,} | Roads: {z.get('road_accessibility')}"
            ),
            new_x=XPos.LMARGIN,
            new_y=YPos.NEXT,
        )
        pdf.set_font("Helvetica", "", 8.5)
        pdf.set_text_color(30, 41, 59)
        for rec in z.get("recommendations", []):
            line = f"  * [{rec.get('urgency', 'High')} - {rec.get('category', 'Action')}] {rec.get('action', '')}"
            pdf.multi_cell(190, 4.8, _clean_text(line))
        pdf.ln(2)

    # Active Alerts Section
    active_alerts = [a for a in alerts if a.get("status") == "Active"][:6]
    if active_alerts:
        pdf.set_font("Helvetica", "B", 12)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 8, "4. Active Flood Alerts Snapshot", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        pdf.set_font("Helvetica", "", 8.5)
        for alert in active_alerts:
            pdf.multi_cell(
                190,
                5,
                _clean_text(f"* [{alert.get('severity')}] {alert.get('title')} - {alert.get('message')}"),
            )

    return bytes(pdf.output())
