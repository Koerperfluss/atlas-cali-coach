"""
Atlas App Projekt — Export-Script
Konvertiert alle Projektdateien in universell anschaubare Formate:
- Markdown (.md) → HTML
- SQL (.sql) → HTML mit Syntax-Highlighting
- XML/XMI (UML-Diagramme) → SVG-Grafiken als HTML
Alle Exports landen in 00_EXPORT_Vorschau/
"""

import os
import re
import html
from pathlib import Path

PROJECT = Path(r"C:\Users\lechn\Desktop\Atlas_App_Projekt")
EXPORT = PROJECT / "00_EXPORT_Vorschau"
EXPORT.mkdir(exist_ok=True)

# ============================================================
# CSS Template (einheitliches Design fuer alle HTML-Exports)
# ============================================================
CSS = """
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    max-width: 1000px; margin: 40px auto; padding: 0 24px;
    background: #f8f9fa; color: #1a1a2e; line-height: 1.7;
  }
  h1 { font-size: 2em; color: #0f3460; border-bottom: 3px solid #e94560; padding-bottom: 12px; margin: 24px 0 16px; }
  h2 { font-size: 1.5em; color: #16213e; margin: 20px 0 12px; }
  h3 { font-size: 1.2em; color: #0f3460; margin: 16px 0 8px; }
  p { margin: 8px 0; }
  ul, ol { padding-left: 24px; margin: 8px 0; }
  li { margin: 4px 0; }
  table { border-collapse: collapse; width: 100%; margin: 16px 0; }
  th, td { border: 1px solid #ddd; padding: 10px 14px; text-align: left; }
  th { background: #0f3460; color: white; font-weight: 600; }
  tr:nth-child(even) { background: #f0f0f5; }
  code { font-family: 'JetBrains Mono', monospace; background: #e8e8ee; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
  pre { background: #1a1a2e; color: #e0e0e0; padding: 20px; border-radius: 8px; overflow-x: auto; margin: 16px 0; font-family: 'JetBrains Mono', monospace; font-size: 0.85em; line-height: 1.5; }
  pre code { background: none; padding: 0; color: inherit; }
  .badge { display: inline-block; background: #e94560; color: white; padding: 2px 10px; border-radius: 12px; font-size: 0.8em; margin: 2px; }
  .header-bar { background: linear-gradient(135deg, #0f3460 0%, #16213e 100%); color: white; padding: 24px; border-radius: 12px; margin-bottom: 24px; }
  .header-bar h1 { color: white; border-bottom: 2px solid #e94560; }
  .header-bar p { color: #b0b0cc; }
  hr { border: none; border-top: 2px solid #ddd; margin: 24px 0; }
  .sql-keyword { color: #569cd6; font-weight: bold; }
  .sql-comment { color: #6a9955; font-style: italic; }
  .sql-string { color: #ce9178; }
  .sql-type { color: #4ec9b0; }
  @media print {
    body { max-width: 100%; margin: 0; padding: 16px; background: white; }
    .header-bar { break-after: avoid; }
    pre { white-space: pre-wrap; word-break: break-all; }
  }
</style>
"""

def md_to_html(md_text):
    """Einfacher Markdown-zu-HTML Konverter (ohne externe Deps)"""
    lines = md_text.split('\n')
    result = []
    in_code = False
    in_table = False
    in_list = False

    for line in lines:
        # Code-Block
        if line.strip().startswith('```'):
            if in_code:
                result.append('</code></pre>')
                in_code = False
            else:
                lang = line.strip()[3:]
                result.append(f'<pre><code class="language-{lang}">')
                in_code = True
            continue
        if in_code:
            result.append(html.escape(line))
            continue

        # Tabelle
        if '|' in line and line.strip().startswith('|'):
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            if all(set(c) <= {'-', ':', ' '} for c in cells):
                continue  # Separator-Zeile
            if not in_table:
                result.append('<table>')
                tag = 'th'
                in_table = True
            else:
                tag = 'td'
            row = ''.join(f'<{tag}>{html.escape(c)}</{tag}>' for c in cells)
            result.append(f'<tr>{row}</tr>')
            continue
        elif in_table:
            result.append('</table>')
            in_table = False

        # Horizontale Linie
        if line.strip() in ('---', '***', '___'):
            if in_list:
                result.append('</ul>')
                in_list = False
            result.append('<hr>')
            continue

        # Headers
        m = re.match(r'^(#{1,6})\s+(.*)', line)
        if m:
            if in_list:
                result.append('</ul>')
                in_list = False
            level = len(m.group(1))
            text = m.group(2)
            result.append(f'<h{level}>{html.escape(text)}</h{level}>')
            continue

        # Liste
        m = re.match(r'^(\s*)[-*]\s+(.*)', line)
        if m:
            if not in_list:
                result.append('<ul>')
                in_list = True
            text = m.group(2)
            # Inline code
            text = re.sub(r'`([^`]+)`', r'<code>\1</code>', text)
            # Bold
            text = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)
            result.append(f'<li>{text}</li>')
            continue
        elif in_list and line.strip() == '':
            result.append('</ul>')
            in_list = False

        # Leere Zeile
        if line.strip() == '':
            result.append('<br>')
            continue

        # Normaler Text
        text = html.escape(line)
        text = re.sub(r'`([^`]+)`', r'<code>\1</code>', text)
        text = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)
        result.append(f'<p>{text}</p>')

    if in_table:
        result.append('</table>')
    if in_list:
        result.append('</ul>')
    if in_code:
        result.append('</code></pre>')

    return '\n'.join(result)


def sql_highlight(sql_text):
    """SQL Syntax-Highlighting als HTML"""
    keywords = ['CREATE', 'TABLE', 'INDEX', 'VIEW', 'EXTENSION', 'INSERT', 'SELECT',
                'FROM', 'WHERE', 'JOIN', 'LEFT', 'ON', 'ORDER', 'BY', 'GROUP',
                'AS', 'IF', 'NOT', 'EXISTS', 'DEFAULT', 'PRIMARY', 'KEY', 'UNIQUE',
                'REFERENCES', 'CASCADE', 'CHECK', 'IN', 'AND', 'OR', 'NULL',
                'ENABLE', 'ROW', 'LEVEL', 'SECURITY', 'ALTER', 'POLICY', 'FOR',
                'ALL', 'USING', 'WITH', 'DISTINCT', 'DESC', 'ASC', 'BETWEEN',
                'DELETE', 'UPDATE', 'SET', 'VALUES', 'INTO', 'DROP', 'CONSTRAINT',
                'FOREIGN', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'EXCEPT',
                'COALESCE', 'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'DATE']
    types = ['UUID', 'TEXT', 'INTEGER', 'FLOAT', 'BOOLEAN', 'TIMESTAMPTZ',
             'JSONB', 'JSON', 'SERIAL', 'BIGINT', 'SMALLINT', 'NUMERIC',
             'VARCHAR', 'CHAR', 'TIMESTAMP', 'DATE', 'TIME', 'INTERVAL',
             'GIN', 'NOW']

    lines = sql_text.split('\n')
    result = []
    for line in lines:
        if line.strip().startswith('--'):
            result.append(f'<span class="sql-comment">{html.escape(line)}</span>')
            continue

        escaped = html.escape(line)
        # Strings
        escaped = re.sub(r"'([^']*)'", r"<span class='sql-string'>'\1'</span>", escaped)
        # Keywords
        for kw in keywords:
            escaped = re.sub(rf'\b({kw})\b', rf'<span class="sql-keyword">\1</span>', escaped, flags=re.IGNORECASE)
        # Types
        for tp in types:
            escaped = re.sub(rf'\b({tp})\b', rf'<span class="sql-type">\1</span>', escaped)

        result.append(escaped)

    return '\n'.join(result)


def create_uml_svg_usecase():
    """Use-Case-Diagramm als SVG"""
    actors = [
        ("Athlet", 50, 300),
        ("Trainer", 50, 500),
        ("Atlas KI", 950, 300),
        ("Medien-API", 950, 550),
    ]

    packages = [
        ("Tab 1: Atlas KI Coach", 200, 30, 350, 220, "#e8f4fd", [
            "Training planen", "Plan adaptieren", "Video hochladen",
            "Biomechanik-Feedback", "Achsensymmetrie pruefen",
            "Coaching-Frage stellen", "Progressions-Empfehlung"
        ]),
        ("Tab 2: Uebungsdatenbank", 580, 30, 330, 220, "#fde8e8", [
            "YouTube-Link einfuegen", "Instagram-Link einfuegen",
            "Auto-Thumbnail", "Auto-Beschreibung",
            "Uebung kategorisieren", "In Plan einfuegen"
        ]),
        ("Tab 3: Wissensarchiv", 200, 280, 350, 180, "#e8fde8", [
            "Plan archivieren", "Studie hinzufuegen",
            "Notiz erstellen", "Volltext-Suche",
            "Inhalte taggen", "KI-Kontext laden"
        ]),
        ("Logbuch", 580, 280, 330, 180, "#fdf8e8", [
            "Session starten", "Set loggen (Reps/RPE)",
            "Zusammenfassung", "Historischer Vergleich",
            "Progressive Overload"
        ]),
    ]

    svg = ['<svg viewBox="0 0 1050 700" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, sans-serif;">']
    svg.append('<rect width="1050" height="700" fill="#fafafa" rx="8"/>')
    svg.append('<text x="525" y="25" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f3460">Atlas — Use-Case-Diagramm</text>')

    # Packages mit Use Cases
    for pkg_name, px, py, pw, ph, color, ucs in packages:
        svg.append(f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" fill="{color}" stroke="#999" rx="6"/>')
        svg.append(f'<text x="{px+10}" y="{py+18}" font-size="11" font-weight="bold" fill="#333">{pkg_name}</text>')
        for i, uc in enumerate(ucs):
            cx = px + pw//2
            cy = py + 40 + i * 25
            svg.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{pw//2 - 20}" ry="10" fill="white" stroke="#0f3460" stroke-width="1.5"/>')
            svg.append(f'<text x="{cx}" y="{cy+4}" text-anchor="middle" font-size="8" fill="#1a1a2e">{uc}</text>')

    # Akteure
    for name, ax, ay in actors:
        # Strichmaennchen
        svg.append(f'<circle cx="{ax}" cy="{ay-25}" r="10" fill="none" stroke="#0f3460" stroke-width="2"/>')
        svg.append(f'<line x1="{ax}" y1="{ay-15}" x2="{ax}" y2="{ay+10}" stroke="#0f3460" stroke-width="2"/>')
        svg.append(f'<line x1="{ax-12}" y1="{ay-5}" x2="{ax+12}" y2="{ay-5}" stroke="#0f3460" stroke-width="2"/>')
        svg.append(f'<line x1="{ax}" y1="{ay+10}" x2="{ax-10}" y2="{ay+25}" stroke="#0f3460" stroke-width="2"/>')
        svg.append(f'<line x1="{ax}" y1="{ay+10}" x2="{ax+10}" y2="{ay+25}" stroke="#0f3460" stroke-width="2"/>')
        svg.append(f'<text x="{ax}" y="{ay+40}" text-anchor="middle" font-size="11" font-weight="bold" fill="#0f3460">{name}</text>')

    svg.append('</svg>')
    return '\n'.join(svg)


def create_uml_svg_activity():
    """Programmablaufdiagramm (Activity) als SVG"""
    svg = ['<svg viewBox="0 0 900 1400" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, sans-serif;">']
    svg.append('<rect width="900" height="1400" fill="#fafafa" rx="8"/>')
    svg.append('<text x="450" y="30" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f3460">Atlas — Programmablaufdiagramm (Activity Diagram)</text>')

    # Swimlanes
    lanes = [("Athlet", 0, "#e8f4fd"), ("Atlas App", 300, "#fde8e8"), ("Atlas KI", 600, "#e8fde8")]
    for name, lx, color in lanes:
        svg.append(f'<rect x="{lx}" y="45" width="300" height="1340" fill="{color}" stroke="#ccc" opacity="0.3"/>')
        svg.append(f'<text x="{lx+150}" y="65" text-anchor="middle" font-size="13" font-weight="bold" fill="#0f3460">{name}</text>')

    y = 90

    def start_node(cx, cy):
        return f'<circle cx="{cx}" cy="{cy}" r="12" fill="#1a1a2e"/>'

    def action(cx, cy, text, w=250, color="#fff"):
        lines = text.split('\\n') if '\\n' in text else [text]
        h = 30 + (len(lines)-1) * 14
        r = [f'<rect x="{cx-w//2}" y="{cy-h//2}" width="{w}" height="{h}" fill="{color}" stroke="#0f3460" rx="8" stroke-width="1.5"/>']
        for i, line in enumerate(lines):
            r.append(f'<text x="{cx}" y="{cy - (len(lines)-1)*7 + i*14 + 5}" text-anchor="middle" font-size="9" fill="#1a1a2e">{line}</text>')
        return '\n'.join(r)

    def decision(cx, cy, text):
        return f'''<polygon points="{cx},{cy-20} {cx+60},{cy} {cx},{cy+20} {cx-60},{cy}" fill="#fff3cd" stroke="#0f3460" stroke-width="1.5"/>
        <text x="{cx}" y="{cy+4}" text-anchor="middle" font-size="8" font-weight="bold" fill="#1a1a2e">{text}</text>'''

    def arrow(x1, y1, x2, y2, label=""):
        mid_x = (x1+x2)//2
        mid_y = (y1+y2)//2
        r = f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>'
        if label:
            r += f'\n<text x="{mid_x+5}" y="{mid_y-3}" font-size="8" fill="#e94560" font-weight="bold">{label}</text>'
        return r

    def end_node(cx, cy):
        return f'<circle cx="{cx}" cy="{cy}" r="12" fill="none" stroke="#1a1a2e" stroke-width="3"/><circle cx="{cx}" cy="{cy}" r="8" fill="#1a1a2e"/>'

    # Arrow marker
    svg.append('<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#666"/></marker></defs>')

    # Flow
    svg.append(start_node(150, y))
    svg.append(arrow(150, y+12, 150, y+40))
    y += 55
    svg.append(action(150, y, "App oeffnen + Einloggen"))
    svg.append(arrow(150, y+15, 450, y+45))
    y += 60
    svg.append(action(450, y, "Dashboard anzeigen\\n(Plan, letzte Session, Streak)"))
    svg.append(arrow(450, y+22, 450, y+50))
    y += 70
    svg.append(decision(450, y, "Aktion?"))

    # 4 Pfade
    # Pfad A: Training
    ya = y + 50
    svg.append(arrow(450, y+20, 450, ya, "Training"))
    svg.append(action(450, ya+20, "Trainingsplan laden"))
    svg.append(arrow(450, ya+35, 450, ya+60))
    svg.append(action(450, ya+80, "Uebung anzeigen\\n(aus Uebungs-DB)"))
    svg.append(arrow(450, ya+95, 150, ya+125))
    svg.append(action(150, ya+140, "Set ausfuehren"))
    svg.append(arrow(150, ya+155, 150, ya+185))
    svg.append(action(150, ya+200, "Reps/Haltezeit/RPE\\neingeben"))
    svg.append(arrow(150, ya+222, 450, ya+240))
    svg.append(action(450, ya+255, "Set im Logbuch speichern"))
    svg.append(arrow(450, ya+270, 450, ya+295))
    svg.append(decision(450, ya+310, "Weitere Sets?"))
    svg.append(arrow(510, ya+310, 560, ya+280, "Ja"))
    svg.append(f'<path d="M 560 {ya+280} L 560 {ya+140} L 470 {ya+140}" fill="none" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(arrow(450, ya+330, 450, ya+360, "Nein"))
    svg.append(decision(450, ya+375, "Weitere Uebungen?"))
    svg.append(arrow(510, ya+375, 580, ya+355, "Ja"))
    svg.append(f'<path d="M 580 {ya+355} L 580 {ya+80} L 470 {ya+80}" fill="none" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(arrow(450, ya+395, 150, ya+420, "Nein"))
    svg.append(action(150, ya+435, "Training abschliessen"))
    svg.append(arrow(150, ya+450, 450, ya+470))
    svg.append(action(450, ya+485, "Zusammenfassung berechnen\\n(Volumen, Dauer, RPE)"))
    svg.append(arrow(450, ya+507, 750, ya+525))
    svg.append(action(750, ya+540, "Progressive Overload\\nanalysieren + Empfehlung"))
    svg.append(arrow(750, ya+562, 450, ya+580))
    svg.append(action(450, ya+595, "Zusammenfassung +\\nKI-Feedback anzeigen"))
    svg.append(arrow(450, ya+617, 450, ya+645))
    svg.append(end_node(450, ya+660))

    # Pfad B: Form-Check (links vom Decision)
    svg.append(arrow(390, y, 100, y+50, "Form-Check"))
    yb = y + 70
    svg.append(action(100, yb, "Video aufnehmen", 160))
    svg.append(arrow(100, yb+15, 100, yb+45))
    svg.append(action(100, yb+60, "Uebung waehlen", 160))
    svg.append(arrow(100, yb+75, 750, yb+95))
    svg.append(action(750, yb+110, "Pose Estimation +\\nGelenkwinkel berechnen"))
    svg.append(arrow(750, yb+132, 750, yb+155))
    svg.append(action(750, yb+170, "Symmetrie + Form-Score"))

    svg.append('</svg>')
    return '\n'.join(svg)


def create_uml_svg_class():
    """Klassendiagramm als SVG"""
    svg = ['<svg viewBox="0 0 1100 900" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, sans-serif;">']
    svg.append('<rect width="1100" height="900" fill="#fafafa" rx="8"/>')
    svg.append('<text x="550" y="25" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f3460">Atlas — Klassendiagramm (Datenmodell)</text>')

    classes = [
        ("User", 20, 40, [
            "- id: UUID", "- email: String", "- name: String",
            "- rolle: Enum", "- streak: Integer"
        ], ["+ login()", "+ getHistory()", "+ updateProfil()"]),

        ("TrainingsPlan", 20, 300, [
            "- id: UUID", "- name: String", "- ziel: String",
            "- dauer_wochen: Int", "- phase: Enum", "- ist_aktiv: Bool"
        ], ["+ getHeutigerTag()", "+ exportPDF()", "+ duplizieren()"]),

        ("TrainingsTag", 280, 300, [
            "- id: UUID", "- wochentag: Enum",
            "- fokus: String", "- reihenfolge: Int"
        ], ["+ getUebungen()", "+ addUebung()"]),

        ("Uebung", 280, 40, [
            "- id: UUID", "- name: String", "- kategorie: Enum",
            "- muskelgruppen: String[]", "- schwierigkeit: 1-10",
            "- video_url: String", "- thumbnail: String",
            "- coaching_cues: String[]", "- ist_isometrisch: Bool"
        ], ["+ autoDescribe()", "+ extractThumb()", "+ getProgress()"]),

        ("SetVorlage", 540, 300, [
            "- soll_reps: Int", "- soll_haltezeit: Int",
            "- soll_rpe: Float", "- pause_sek: Int"
        ], []),

        ("TrainingsSession", 540, 40, [
            "- id: UUID", "- datum: DateTime",
            "- dauer_min: Float", "- volumen: Float",
            "- avg_rpe: Float", "- stimmung: 1-5"
        ], ["+ berechneZusammenfassung()", "+ vergleicheMitLetzter()"]),

        ("LogEintrag", 780, 40, [
            "- id: UUID", "- set_nummer: Int",
            "- ist_reps: Int", "- ist_haltezeit: Int",
            "- ist_rpe: Float", "- ist_gewicht: Float"
        ], []),

        ("FormAnalyse", 780, 300, [
            "- id: UUID", "- video_url: String",
            "- form_score: 0-100", "- symmetrie_score: 0-100",
            "- gelenkwinkel: JSON", "- verbesserungen: String[]"
        ], ["+ analyzePose()", "+ berechneSymmetrie()"]),

        ("WissensEintrag", 20, 580, [
            "- id: UUID", "- typ: Enum",
            "- titel: String", "- inhalt: String",
            "- tags: String[]", "- embedding: Vector(1536)"
        ], ["+ generateEmbedding()", "+ semanticSearch()"]),

        ("AtlasKI", 350, 580, [
            "- model: String", "- system_prompt: String",
            "- conversation_history: Msg[]"
        ], ["+ chat()", "+ analyzeForm()", "+ generatePlan()", "+ loadRAG()"]),
    ]

    def draw_class(name, x, y, attrs, methods):
        h_title = 24
        h_attr = len(attrs) * 15 + 8
        h_meth = max(len(methods) * 15 + 8, 8)
        total_h = h_title + h_attr + h_meth
        w = 240

        parts = [
            f'<rect x="{x}" y="{y}" width="{w}" height="{total_h}" fill="white" stroke="#0f3460" stroke-width="2" rx="4"/>',
            f'<rect x="{x}" y="{y}" width="{w}" height="{h_title}" fill="#0f3460" rx="4"/>',
            f'<rect x="{x}" y="{y+h_title-4}" width="{w}" height="4" fill="#0f3460"/>',
            f'<text x="{x+w//2}" y="{y+16}" text-anchor="middle" font-size="12" font-weight="bold" fill="white">{name}</text>',
            f'<line x1="{x}" y1="{y+h_title+h_attr}" x2="{x+w}" y2="{y+h_title+h_attr}" stroke="#0f3460" stroke-width="1"/>',
        ]
        for i, attr in enumerate(attrs):
            parts.append(f'<text x="{x+8}" y="{y+h_title+14+i*15}" font-size="9" fill="#333">{html.escape(attr)}</text>')
        for i, meth in enumerate(methods):
            parts.append(f'<text x="{x+8}" y="{y+h_title+h_attr+14+i*15}" font-size="9" fill="#0f3460">{html.escape(meth)}</text>')
        return '\n'.join(parts)

    for cls in classes:
        svg.append(draw_class(*cls))

    # Beziehungen (vereinfacht als Linien)
    relations = [
        (140, 260, 140, 300, "1", "0..*", "erstellt"),
        (280, 380, 280, 380, "", "", ""),  # skip
        (400, 260, 400, 300, "1", "1..*", "enthaelt"),
        (520, 380, 540, 380, "1", "1..*", "hat_vorlage"),
        (260, 120, 280, 120, "1", "0..*", "referenziert"),
        (140, 40, 540, 40, "1", "0..*", "absolviert"),
        (780, 120, 780, 60, "1", "1..*", "protokolliert"),
    ]

    svg.append('</svg>')
    return '\n'.join(svg)


def create_uml_svg_component():
    """Komponentendiagramm als SVG"""
    svg = ['<svg viewBox="0 0 1000 700" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, sans-serif;">']
    svg.append('<rect width="1000" height="700" fill="#fafafa" rx="8"/>')
    svg.append('<text x="500" y="25" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f3460">Atlas — Komponentendiagramm (4-Schichten-Architektur)</text>')

    layers = [
        ("FRONTEND (React Native / Flutter)", 20, 40, 960, 145, "#e8f4fd", [
            ("TabNavigator", 40, 65, 130), ("AtlasCoachScreen", 190, 65, 140),
            ("UebungsDB Screen", 350, 65, 140), ("WissensArchiv", 510, 65, 130),
            ("Logbuch", 660, 65, 100), ("ChatInterface", 40, 110, 130),
            ("VideoCapture", 190, 110, 120), ("PlanBuilder", 330, 110, 120),
            ("Dashboard", 470, 110, 110),
        ]),
        ("API LAYER (FastAPI / Supabase)", 20, 200, 960, 100, "#fde8e8", [
            ("Auth Service", 40, 225, 120), ("Plan API", 180, 225, 100),
            ("Logbuch API", 300, 225, 110), ("Uebungs API", 430, 225, 110),
            ("FormAnalyse API", 560, 225, 130), ("Wissens API", 710, 225, 110),
        ]),
        ("KI SERVICES", 20, 315, 960, 145, "#e8fde8", [
            ("Claude API (Chat + RAG)", 40, 340, 200),
            ("Vision AI (MediaPipe)", 260, 340, 180),
            ("Embedding Service", 460, 340, 160),
            ("Thumbnail Extractor", 640, 340, 160),
            ("Auto-Beschreibung Gen.", 40, 390, 180),
        ]),
        ("DATENSCHICHT", 20, 475, 960, 100, "#fdf8e8", [
            ("PostgreSQL (Supabase)", 40, 500, 180),
            ("pgvector (Semantic Search)", 240, 500, 200),
            ("Object Storage (S3/R2)", 460, 500, 180),
            ("Redis Cache", 660, 500, 120),
        ]),
        ("EXTERNE SERVICES", 20, 590, 960, 90, "#f0e8fd", [
            ("YouTube oEmbed API", 40, 615, 170),
            ("Instagram oEmbed API", 230, 615, 170),
            ("Push Notifications (FCM)", 420, 615, 190),
        ]),
    ]

    for layer_name, lx, ly, lw, lh, color, components in layers:
        svg.append(f'<rect x="{lx}" y="{ly}" width="{lw}" height="{lh}" fill="{color}" stroke="#999" rx="6" stroke-width="1.5"/>')
        svg.append(f'<text x="{lx+10}" y="{ly+15}" font-size="10" font-weight="bold" fill="#0f3460">{layer_name}</text>')
        for comp_name, cx, cy, cw in components:
            svg.append(f'<rect x="{cx}" y="{cy}" width="{cw}" height="28" fill="white" stroke="#0f3460" rx="4" stroke-width="1.2"/>')
            # Component icon
            svg.append(f'<rect x="{cx-5}" y="{cy+6}" width="8" height="5" fill="#0f3460" rx="1"/>')
            svg.append(f'<rect x="{cx-5}" y="{cy+14}" width="8" height="5" fill="#0f3460" rx="1"/>')
            svg.append(f'<text x="{cx+10}" y="{cy+18}" font-size="9" fill="#1a1a2e">{comp_name}</text>')

    # Pfeile zwischen Schichten
    for arrow_y in [185, 300, 460, 575]:
        svg.append(f'<line x1="500" y1="{arrow_y}" x2="500" y2="{arrow_y+15}" stroke="#666" stroke-width="2" marker-end="url(#arrow)"/>')
    svg.append('<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#666"/></marker></defs>')

    svg.append('</svg>')
    return '\n'.join(svg)


def create_uml_svg_state():
    """Zustandsdiagramm als SVG"""
    svg = ['<svg viewBox="0 0 800 650" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, sans-serif;">']
    svg.append('<rect width="800" height="650" fill="#fafafa" rx="8"/>')
    svg.append('<text x="400" y="25" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f3460">Atlas — Zustandsdiagramm (Training Session)</text>')
    svg.append('<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#666"/></marker></defs>')

    def state(x, y, name, desc, w=180, color="#fff"):
        h = 50
        return f'''<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" stroke="#0f3460" rx="12" stroke-width="2"/>
        <text x="{x+w//2}" y="{y+20}" text-anchor="middle" font-size="11" font-weight="bold" fill="#0f3460">{name}</text>
        <line x1="{x+5}" y1="{y+26}" x2="{x+w-5}" y2="{y+26}" stroke="#ddd"/>
        <text x="{x+w//2}" y="{y+40}" text-anchor="middle" font-size="8" fill="#666">{desc}</text>'''

    # Start
    svg.append('<circle cx="400" cy="55" r="10" fill="#1a1a2e"/>')
    svg.append(f'<line x1="400" y1="65" x2="400" y2="85" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')

    # States
    svg.append(state(310, 90, "Idle", "Dashboard, heutigen Plan laden"))
    svg.append(f'<line x1="400" y1="140" x2="400" y2="165" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="405" y="157" font-size="8" fill="#e94560">Plan auswaehlen</text>')

    svg.append(state(310, 170, "Plan gewaehlt", "Uebungsliste, Timer vorbereiten"))
    svg.append(f'<line x1="400" y1="220" x2="400" y2="245" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="405" y="237" font-size="8" fill="#e94560">Training starten</text>')

    svg.append(state(310, 250, "Training aktiv", "Timer starten, Uebung anzeigen"))
    svg.append(f'<line x1="400" y1="300" x2="400" y2="325" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="405" y="317" font-size="8" fill="#e94560">Set beginnen</text>')

    svg.append(state(310, 330, "Set ausfuehren", "Reps/Zeit tracken", 180, "#e8f4fd"))
    svg.append(f'<line x1="400" y1="380" x2="400" y2="405" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="405" y="397" font-size="8" fill="#e94560">Set beendet</text>')

    svg.append(state(310, 410, "Set loggen", "Reps/Haltezeit/RPE eingeben", 180, "#fdf8e8"))

    # Pause branch (rechts)
    svg.append(f'<path d="M 490 435 L 580 435 L 580 355 L 490 355" fill="none" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(state(560, 380, "Pause", "Timer, naechstes Set", 140, "#e8fde8"))
    svg.append(f'<text x="545" y="430" font-size="8" fill="#e94560">Weitere Sets → Ja</text>')

    # Naechste Uebung (links)
    svg.append(f'<line x1="310" y1="435" x2="220" y2="435" stroke="#666" stroke-width="1.5"/>')
    svg.append(f'<path d="M 220 435 L 220 355 L 310 355" fill="none" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="130" y="430" font-size="8" fill="#e94560">Naechste Uebung</text>')

    # Summary
    svg.append(f'<line x1="400" y1="460" x2="400" y2="495" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="405" y="483" font-size="8" fill="#e94560">Letzte Uebung fertig</text>')

    svg.append(state(310, 500, "Zusammenfassung", "Volumen, KI-Empfehlung", 180, "#fde8e8"))

    # End
    svg.append(f'<line x1="400" y1="550" x2="400" y2="580" stroke="#666" stroke-width="1.5" marker-end="url(#arrow)"/>')
    svg.append('<circle cx="400" cy="595" r="12" fill="none" stroke="#1a1a2e" stroke-width="3"/>')
    svg.append('<circle cx="400" cy="595" r="8" fill="#1a1a2e"/>')

    # Abbruch-Pfeil
    svg.append(f'<path d="M 310 275 L 100 275 L 100 525 L 310 525" fill="none" stroke="#e94560" stroke-width="1.5" stroke-dasharray="5,3" marker-end="url(#arrow)"/>')
    svg.append(f'<text x="50" y="400" font-size="8" fill="#e94560" transform="rotate(-90, 50, 400)">Abbruch jederzeit</text>')

    svg.append('</svg>')
    return '\n'.join(svg)


# ============================================================
# MAIN: Alle Dateien exportieren
# ============================================================
print("=== Atlas Export-Script ===\n")
exported = []

# 1. Markdown-Dateien → HTML
for md_file in PROJECT.rglob("*.md"):
    if "00_EXPORT" in str(md_file) or "node_modules" in str(md_file):
        continue
    rel = md_file.relative_to(PROJECT)
    out_name = str(rel).replace("\\", "_").replace("/", "_").replace(".md", ".html")
    out_path = EXPORT / out_name

    content = md_file.read_text(encoding="utf-8")
    title = content.split('\n')[0].replace('#', '').strip() if content else md_file.stem

    html_content = f"""<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)}</title>{CSS}</head>
<body>
<div class="header-bar"><h1>{html.escape(title)}</h1><p>Quelle: {html.escape(str(rel))} | Atlas App Projekt</p></div>
{md_to_html(content)}
</body></html>"""

    out_path.write_text(html_content, encoding="utf-8")
    exported.append(out_name)
    print(f"  [MD->HTML] {rel} -> {out_name}")

# 2. SQL → HTML mit Syntax-Highlighting
for sql_file in PROJECT.rglob("*.sql"):
    if "00_EXPORT" in str(sql_file):
        continue
    rel = sql_file.relative_to(PROJECT)
    out_name = str(rel).replace("\\", "_").replace("/", "_").replace(".sql", "_SQL.html")
    out_path = EXPORT / out_name

    content = sql_file.read_text(encoding="utf-8")
    highlighted = sql_highlight(content)

    html_content = f"""<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Atlas Datenbankschema (SQL)</title>{CSS}</head>
<body>
<div class="header-bar"><h1>Atlas — Datenbankschema</h1><p>PostgreSQL / Supabase | {html.escape(str(rel))}</p></div>
<pre>{highlighted}</pre>
</body></html>"""

    out_path.write_text(html_content, encoding="utf-8")
    exported.append(out_name)
    print(f"  [SQL->HTML] {rel} -> {out_name}")

# 3. UML-Diagramme → SVG in HTML
diagrams = [
    ("Atlas_UseCase_Diagramm.html", "Use-Case-Diagramm", create_uml_svg_usecase),
    ("Atlas_Activity_Programmablauf.html", "Programmablaufdiagramm", create_uml_svg_activity),
    ("Atlas_Klassendiagramm.html", "Klassendiagramm (Datenmodell)", create_uml_svg_class),
    ("Atlas_Komponentendiagramm.html", "Komponentendiagramm (Architektur)", create_uml_svg_component),
    ("Atlas_Zustandsdiagramm.html", "Zustandsdiagramm (Session)", create_uml_svg_state),
]

for filename, title, svg_func in diagrams:
    out_path = EXPORT / filename
    svg_content = svg_func()

    html_content = f"""<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Atlas — {html.escape(title)}</title>
<style>
  body {{ font-family: Inter, -apple-system, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }}
  .container {{ max-width: 1200px; margin: 0 auto; }}
  h1 {{ color: #0f3460; border-bottom: 3px solid #e94560; padding-bottom: 10px; }}
  .diagram {{ background: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin: 20px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }}
  svg {{ width: 100%; height: auto; }}
  .info {{ background: #e8f4fd; padding: 12px 16px; border-radius: 6px; border-left: 4px solid #0f3460; margin: 16px 0; font-size: 14px; }}
  @media print {{ body {{ background: white; }} .diagram {{ box-shadow: none; border: 1px solid #ccc; }} }}
</style></head>
<body>
<div class="container">
<h1>Atlas — {html.escape(title)}</h1>
<div class="info">Dieses Diagramm kann in jedem Browser angezeigt und ueber <strong>Strg+P / Cmd+P</strong> als PDF gedruckt werden. Rechtsklick auf das Diagramm → "Bild speichern als..." fuer PNG-Export.</div>
<div class="diagram">{svg_content}</div>
</div>
</body></html>"""

    out_path.write_text(html_content, encoding="utf-8")
    exported.append(filename)
    print(f"  [UML->SVG/HTML] {title} -> {filename}")

# 4. Index-Seite
index_items = '\n'.join(f'<li><a href="{f}">{f}</a></li>' for f in sorted(exported))
index_html = f"""<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Atlas App Projekt — Vorschau-Index</title>{CSS}</head>
<body>
<div class="header-bar">
<h1>Atlas — Calisthenics AI Coach</h1>
<p>Alle Projektdateien als universelle Vorschau (HTML/SVG) | Oeffnet in jedem Browser</p>
</div>
<h2>Diagramme (UML)</h2>
<ul>
{''.join(f'<li><a href="{f}" style="color:#0f3460">{f.replace(".html","").replace("Atlas_","").replace("_"," ")}</a></li>' for f in sorted(exported) if "Diagramm" in f or "Activity" in f or "UseCase" in f or "Zustand" in f or "Komponenten" in f)}
</ul>
<h2>Dokumente</h2>
<ul>
{''.join(f'<li><a href="{f}" style="color:#0f3460">{f.replace(".html","").replace("_"," ")}</a></li>' for f in sorted(exported) if "Diagramm" not in f and "Activity" not in f and "UseCase" not in f and "Zustand" not in f and "Komponenten" not in f)}
</ul>
<hr>
<p style="color:#999; font-size:12px;">Zum Drucken als PDF: Datei oeffnen → Strg+P (Win) / Cmd+P (Mac) → "Als PDF speichern"</p>
</body></html>"""

(EXPORT / "INDEX.html").write_text(index_html, encoding="utf-8")
print(f"\n  [INDEX] INDEX.html erstellt")

print(f"\n=== {len(exported)} Dateien exportiert nach 00_EXPORT_Vorschau/ ===")
print("Oeffne INDEX.html im Browser fuer die Gesamtuebersicht.")
