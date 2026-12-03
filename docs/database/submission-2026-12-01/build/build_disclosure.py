"""Render the exact disclosure prose as a legible separate course upload."""
from pathlib import Path
from xml.sax.saxutils import escape
import re
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor
BASE = Path(__file__).resolve().parents[1]
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='DisclosureBody', fontName='Helvetica', fontSize=10.5, leading=14, spaceAfter=9))
styles.add(ParagraphStyle(name='DisclosureHeading', fontName='Helvetica-Bold', fontSize=12, leading=16, spaceBefore=9, spaceAfter=6, textColor=HexColor('#142b43')))
styles.add(ParagraphStyle(name='DisclosureTitle', fontName='Helvetica-Bold', fontSize=16, leading=20, spaceAfter=12, textColor=HexColor('#142b43')))
story=[]
for block in (BASE/'deliverables/ai-disclosure.md').read_text().strip().split('\n\n'):
    style='DisclosureBody'
    if block.startswith('## '): block=block[3:];style='DisclosureHeading'
    elif block.startswith('# '): block=block[2:];style='DisclosureTitle'
    text=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',escape(block).replace('\n',' '))
    story.append(Paragraph(text,styles[style]))
SimpleDocTemplate(str(BASE/'deliverables/src-ai-disclosure.pdf'),pagesize=letter,rightMargin=48,leftMargin=48,topMargin=42,bottomMargin=42,title='AI use disclosure - database artifacts',author='').build(story)
