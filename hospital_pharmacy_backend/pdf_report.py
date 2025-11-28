# pdf_report.py
import io
from typing import Dict, Any, Optional

import plotly.io as pio
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak
)
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.lib import colors


def fig_to_png_bytes(fig, width=1200, height=650, scale=2) -> bytes:
    # Uses kaleido under the hood
    return pio.to_image(fig, format="png", width=width, height=height, scale=scale)


def _kpi_table(kpis: Dict[str, Any]) -> Table:
    rows = [
        ["Total Sales", f"{kpis.get('total_sales', 0):,.2f}"],
        ["Total Quantity", f"{kpis.get('total_qty', 0):,.2f}"],
        ["Unique Documents", f"{kpis.get('unique_docs', 0):,}"],
        ["Avg Unit Price", f"{kpis.get('avg_unit_price', 0):,.4f}"],
        ["YoY Growth", (f"{kpis['yoy']:.2f}%" if kpis.get("yoy") is not None else "—")],
    ]

    t = Table(rows, colWidths=[7.5 * cm, 8.0 * cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EAF2F8")),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#003366")),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.lightgrey),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.whitesmoke, colors.white]),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("PADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def _filters_table(filters_summary: Dict[str, Any]) -> Table:
    rows = []
    for k, v in filters_summary.items():
        rows.append([str(k), str(v)])
    if not rows:
        rows = [["(none)", ""]]

    t = Table(rows, colWidths=[5.0 * cm, 10.5 * cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EAF2F8")),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#003366")),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.lightgrey),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.whitesmoke, colors.white]),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("PADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def _header_footer(canvas, doc, title: str):
    canvas.saveState()
    canvas.setFont("Helvetica", 9)
    canvas.setFillColor(colors.HexColor("#003366"))
    canvas.drawString(2.2 * cm, 1.5 * cm, title)
    canvas.drawRightString(A4[0] - 2.2 * cm, 1.5 * cm, f"Page {doc.page}")
    canvas.restoreState()


def build_professional_pdf(
    *,
    output_stream: io.BytesIO,
    report_title: str,
    generated_at: str,
    filters_summary: Dict[str, Any],
    kpis: Dict[str, Any],
    charts: Dict[str, Any],  # map key -> plotly figure
    chart_order: Optional[list] = None,
):
    styles = getSampleStyleSheet()
    title_style = styles["Title"]
    h2 = styles["Heading2"]
    body = styles["BodyText"]

    doc = SimpleDocTemplate(
        output_stream,
        pagesize=A4,
        leftMargin=36, rightMargin=36, topMargin=36, bottomMargin=48
    )

    story = []

    # Cover / Summary page
    story.append(Paragraph(report_title, title_style))
    story.append(Paragraph(f"Generated: {generated_at}", body))
    story.append(Spacer(1, 10))

    story.append(Paragraph("Applied Filters", h2))
    story.append(Spacer(1, 6))
    story.append(_filters_table(filters_summary))
    story.append(Spacer(1, 14))

    story.append(Paragraph("Key Metrics", h2))
    story.append(Spacer(1, 6))
    story.append(_kpi_table(kpis))

    story.append(PageBreak())

    # Charts
    story.append(Paragraph("Visual Analysis", h2))
    story.append(Spacer(1, 8))

    # Default order (keys must exist in charts dict)
    if chart_order is None:
        chart_order = [
            ("Monthly Sales Trend", "monthly_sales"),
            ("Top Departments by Sales", "dept_sales"),
            ("Sales by Store (Treemap)", "store_treemap"),
            ("Category × Store Heatmap", "cat_store_heatmap"),
            ("Movement Type Distribution", "movement_pie"),
            ("Top Drugs by Sales", "top_drugs"),
            ("Sales by Age Group", "age_sales"),
            ("Age Distribution", "age_hist"),
            ("Correlation Heatmap", "corr_heatmap"),
        ]

    max_width = 17.2 * cm

    count_on_page = 0
    for label, key in chart_order:
        if key not in charts:
            continue

        fig = charts[key]
        png_bytes = fig_to_png_bytes(fig)

        img = Image(io.BytesIO(png_bytes))
        img.drawWidth = max_width
        img.drawHeight = max_width * 0.55

        story.append(Paragraph(label, styles["Heading3"]))
        story.append(Spacer(1, 4))
        story.append(img)
        story.append(Spacer(1, 10))

        count_on_page += 1
        if count_on_page >= 2:  # 2 charts per page
            story.append(PageBreak())
            count_on_page = 0

    doc.build(
        story,
        onFirstPage=lambda c, d: _header_footer(c, d, report_title),
        onLaterPages=lambda c, d: _header_footer(c, d, report_title),
    )
