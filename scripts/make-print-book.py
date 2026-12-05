"""Create the downloadable edition from the same text and illustrations as the web reader."""
import io
import json
from pathlib import Path

from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

root = Path(__file__).resolve().parents[1]
art = root / "public/art"
pages = json.loads((root / "app/story.json").read_text())
pdfmetrics.registerFont(TTFont("Bangers", root / "public/fonts/bangers.ttf"))
width, height = A4
ink, violet, yellow = map(HexColor, ("#292039", "#6542b4", "#ffd34e"))
paper = HexColor("#fffaf0")
out = root / "public/downloads/super-kids-a4.pdf"
out.parent.mkdir(exist_ok=True)
book = canvas.Canvas(str(out), pagesize=A4, pageCompression=1)
book.setTitle("Super Kids")
book.setAuthor("Sereen Khatib")
book.setSubject("Illustrated storybook")

def background():
    book.setFillColor(paper)
    book.rect(0, 0, width, height, stroke=0, fill=1)

def label(x, y, words, font="Helvetica-Bold", size=12, color=ink):
    book.setFillColor(color)
    book.setFont(font, size)
    book.drawString(x, y, words)

def plate(name, y_top, max_width):
    with Image.open(art / f"{name}.webp") as image:
        image_bytes = io.BytesIO()
        image.convert("RGB").save(image_bytes, format="JPEG", quality=90, subsampling=1)
        printed_height = max_width * image.height / image.width
    x = (width - max_width) / 2
    y = y_top - printed_height
    book.setFillColor(ink)
    book.rect(x + 3, y - 4, max_width, printed_height, fill=1, stroke=0)
    book.drawImage(ImageReader(image_bytes), x, y, max_width, printed_height)
    book.setLineWidth(1.5)
    book.setStrokeColor(ink)
    book.rect(x, y, max_width, printed_height, fill=0, stroke=1)
    return y

def credit(x, y):
    book.saveState()
    book.translate(x, y)
    book.rotate(6)
    book.setFillColor(yellow)
    book.setStrokeColor(ink)
    book.setLineWidth(1.5)
    points = [(0,17),(5,13),(11,14),(13,8),(17,4),(15,-2),(17,-7),(11,-11),(8,-16),(2,-14),(-3,-18),(-8,-14),(-14,-14),(-15,-8),(-19,-4),(-17,2),(-18,7),(-12,11),(-10,16),(-4,14)]
    path = book.beginPath()
    path.moveTo(*points[0])
    for point in points[1:]:
        path.lineTo(*point)
    path.close()
    book.drawPath(path, fill=1, stroke=1)
    book.setFont("Helvetica-BoldOblique", 13)
    book.setFillColor(ink)
    book.drawCentredString(-1, -4, "SK")
    book.restoreState()
    label(x + 23, y - 5, "By Sereen Khatib", size=15)

background()
label(39, height - 65, "Sereen’s Bookshelf", size=14, color=violet)
book.setFillColor(ink)
book.rect(39, height - 81, width - 78, 1.5, fill=1, stroke=0)
label(36, height - 208, "Super", "Bangers", 113)
label(36 + pdfmetrics.stringWidth("Super ", "Bangers", 113), height - 208, "Kids", "Bangers", 113, violet)
credit(57, height - 254)
plate("cover", height - 298, width - 78)
book.showPage()

for scene in pages:
    background()
    label(39, height - 45, "Super Kids", font="Bangers", size=22, color=violet)
    book.setFont("Helvetica", 12)
    book.setFillColor(ink)
    book.drawRightString(width - 39, height - 43, f"Page {scene['number']}")
    image_bottom = plate(scene["art"], height - 75, width - 78)
    y = image_bottom - 56
    label(39, y, scene["title"], "Bangers", 37)
    y -= 42
    for paragraph in scene["paragraphs"]:
        for line in simpleSplit(paragraph, "Times-Roman", 20, width - 84):
            label(41, y, line, "Times-Roman", 20)
            y -= 26
        y -= 10
    if scene is pages[-1]:
        label(41, y - 8, "The End", "Bangers", 28, violet)
    if y < 35:
        raise ValueError(f"Page {scene['number']} needs more room for text")
    book.showPage()
book.save()
