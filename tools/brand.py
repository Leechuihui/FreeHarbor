#!/usr/bin/env python3
"""brand.py — 生成 FreeHarbor 的宣传图（纯 SVG，无第三方依赖）

设计语言参考 Six Senses 的奢华质感：
  · 宣纸象牙底 / 深海墨 / 橄榄 / 黄铜四色
  · Didot 一路的衬线大标题 + 宽字距无衬线脚标
  · 发丝线、菱形符号、留白即排版

产出（全部 2 倍尺寸，矢量可无损放大）：
  assets/brand/hero-light.svg     主视觉（浅色主题）
  assets/brand/hero-dark.svg      主视觉（深色主题，README 用 <picture> 切换）
  assets/brand/triptych.svg       三联画：自动 / 验证 / 双语
  assets/brand/divider.svg        章节分隔饰线
  assets/brand/quote.svg          题词牌
  assets/brand/footer-light.svg   落款（墨底，浅色主题用）
  assets/brand/footer-dark.svg    落款（纸底，深色主题用）

用法：
  python3 tools/brand.py            # 写入 assets/brand/
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "brand"

# ---------- 色板 ----------
PAPER = "#F7F1E6"   # 宣纸象牙
PAPER_DEEP = "#EDE3D0"
INK = "#1C2A23"     # 深海墨
INK_SOFT = "#43524A"
OLIVE = "#6C7357"
BRASS = "#B48C4F"   # 黄铜
BRASS_LIGHT = "#C9A96F"
MIST = "#CEC6B4"
DARK = "#121C17"    # 深色主题底色
DARK_DEEP = "#0B120E"
IVORY = "#F2E9D8"

# ---------- 字体 ----------
SERIF = "Didot, 'Bodoni 72', 'Playfair Display', Georgia, 'Times New Roman', serif"
SANS = "'Avenir Next', Avenir, 'Helvetica Neue', Helvetica, Arial, sans-serif"
CN_SERIF = "'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Source Han Serif SC', 'SimSun', serif"


def esc(text: str) -> str:
    """XML 转义，文案里出现 & < > 时不至于把 SVG 弄坏。"""
    return (text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def label(x, y, text, size=24, tracking=8, fill=BRASS, weight="400", family=SANS, anchor="middle"):
    """宽字距脚标：Six Senses 式的全大写小字。"""
    return (
        f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" '
        f'letter-spacing="{tracking}" fill="{fill}" text-anchor="{anchor}">{esc(text)}</text>'
    )


def serif_text(x, y, text, size=48, tracking=0, fill=INK, italic=False, anchor="middle", family=SERIF, weight="400"):
    style = ' font-style="italic"' if italic else ""
    return (
        f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}"'
        f'{style} letter-spacing="{tracking}" fill="{fill}" text-anchor="{anchor}">{esc(text)}</text>'
    )


def diamond(x, y, r=7, fill=BRASS, opacity=1.0, stroke=None, sw=1.0):
    body = f'M {x} {y - r} L {x + r} {y} L {x} {y + r} L {x - r} {y} Z'
    paint = f'fill="none" stroke="{stroke}" stroke-width="{sw}"' if stroke else f'fill="{fill}"'
    return f'<path d="{body}" {paint} opacity="{opacity}"/>'


def ornament(x, y, span=190, color=BRASS, opacity=0.75):
    """一条被菱形截断的发丝线。"""
    return (
        f'<g opacity="{opacity}" stroke="{color}" stroke-width="1">'
        f'<line x1="{x - span}" y1="{y}" x2="{x - 26}" y2="{y}"/>'
        f'<line x1="{x + 26}" y1="{y}" x2="{x + span}" y2="{y}"/>'
        f'<circle cx="{x - span}" cy="{y}" r="1.6" fill="{color}" stroke="none"/>'
        f'<circle cx="{x + span}" cy="{y}" r="1.6" fill="{color}" stroke="none"/>'
        f"</g>"
        + diamond(x, y, 7, fill=color, opacity=opacity)
        + diamond(x, y, 3, fill="none", stroke=color, opacity=opacity)
    )


def grain(seed=7):
    """极轻的胶片颗粒，避免大面积平色显得廉价。"""
    return (
        '<filter id="grain" x="0" y="0" width="100%" height="100%">'
        f'<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="{seed}" result="n"/>'
        '<feColorMatrix in="n" type="saturate" values="0"/>'
        '<feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer>'
        "</filter>"
    )


def frame(w, h, inset=64, color=BRASS, outer_op=0.85, inner_op=0.35):
    inner = inset + 28
    return (
        f'<rect x="{inset}" y="{inset}" width="{w - inset * 2}" height="{h - inset * 2}" '
        f'fill="none" stroke="{color}" stroke-width="1.6" opacity="{outer_op}"/>'
        f'<rect x="{inner}" y="{inner}" width="{w - inner * 2}" height="{h - inner * 2}" '
        f'fill="none" stroke="{color}" stroke-width="1" opacity="{inner_op}"/>'
        + "".join(
            diamond(x, y, 5, fill=color, opacity=outer_op)
            for x, y in ((inset, inset), (w - inset, inset), (inset, h - inset), (w - inset, h - inset))
        )
    )


def waves(y0, width, color=INK, count=5):
    """地平线以下的水纹：一层层变淡的发丝曲线。"""
    out = []
    for i in range(count):
        y = y0 + 22 + i * 24
        op = 0.16 - i * 0.024
        # 相位逐层错开，避免看出重复
        p = (i % 2) * 60
        out.append(
            f'<path d="M 130 {y} C 520 {y - 10 + p / 6}, 860 {y + 12 - p / 6}, 1200 {y} '
            f'S 1880 {y - 12 + p / 6}, {width - 130} {y}" fill="none" stroke="{color}" '
            f'stroke-width="1" opacity="{op:.3f}"/>'
        )
    return "".join(out)


def lighthouse(x, y, height=380, color=INK, accent=BRASS):
    """线稿灯塔：塔身、环带、观景台、灯室、塔顶，外加水面倒影。"""
    top = y - height
    foot, neck = 27, 15
    body = (
        # 塔身
        f'<path d="M {x - foot} {y} L {x - neck} {top + 44} L {x + neck} {top + 44} L {x + foot} {y} Z" '
        f'fill="none" stroke="{color}" stroke-width="2.4"/>'
        # 塔门
        f'<path d="M {x - 8} {y} L {x - 8} {y - 42} Q {x} {y - 54} {x + 8} {y - 42} L {x + 8} {y} Z" '
        f'fill="none" stroke="{color}" stroke-width="1.6" opacity="0.7"/>'
    )
    # 塔身环带：沿锥面宽度收窄
    bands = []
    for i in range(1, 5):
        t = i / 5
        yy = y - (y - (top + 44)) * t
        half = foot + (neck - foot) * t
        bands.append(f'<line x1="{x - half}" y1="{yy}" x2="{x + half}" y2="{yy}" stroke="{accent}" stroke-width="1.4" opacity="0.85"/>')
    gallery = (
        f'<line x1="{x - 32}" y1="{top + 44}" x2="{x + 32}" y2="{top + 44}" stroke="{color}" stroke-width="2.4"/>'
        f'<line x1="{x - 32}" y1="{top + 44}" x2="{x - 32}" y2="{top + 58}" stroke="{color}" stroke-width="1.6"/>'
        f'<line x1="{x + 32}" y1="{top + 44}" x2="{x + 32}" y2="{top + 58}" stroke="{color}" stroke-width="1.6"/>'
        f'<line x1="{x - 32}" y1="{top + 58}" x2="{x + 32}" y2="{top + 58}" stroke="{color}" stroke-width="1.6"/>'
    )
    lantern = (
        f'<rect x="{x - 17}" y="{top + 6}" width="34" height="38" fill="none" stroke="{color}" stroke-width="2.2"/>'
        f'<line x1="{x - 5}" y1="{top + 6}" x2="{x - 5}" y2="{top + 44}" stroke="{color}" stroke-width="1" opacity="0.6"/>'
        f'<line x1="{x + 5}" y1="{top + 6}" x2="{x + 5}" y2="{top + 44}" stroke="{color}" stroke-width="1" opacity="0.6"/>'
        f'<circle cx="{x}" cy="{top + 25}" r="4.5" fill="{accent}"/>'
        # 塔顶
        f'<path d="M {x - 24} {top + 6} L {x} {top - 26} L {x + 24} {top + 6} Z" fill="none" stroke="{color}" stroke-width="2.2"/>'
        f'<line x1="{x}" y1="{top - 26}" x2="{x}" y2="{top - 40}" stroke="{color}" stroke-width="1.6"/>'
    )
    reflection = (
        f'<line x1="{x}" y1="{y + 10}" x2="{x}" y2="{y + 58}" stroke="{color}" stroke-width="1" '
        f'stroke-dasharray="3 7" opacity="0.35"/>'
        f'<line x1="{x - foot}" y1="{y + 70}" x2="{x + foot}" y2="{y + 70}" stroke="{color}" stroke-width="1" opacity="0.18"/>'
    )
    return f"<g>" + body + "".join(bands) + gallery + lantern + reflection + "</g>"


def sailboat(x, y, color=INK, accent=BRASS):
    """一叶线稿帆船，火漆点一样的小物件。"""
    return (
        f'<g>'
        f'<path d="M {x - 30} {y} Q {x} {y + 15} {x + 30} {y} Z" fill="none" stroke="{color}" stroke-width="2"/>'
        f'<line x1="{x}" y1="{y - 2}" x2="{x}" y2="{y - 96}" stroke="{color}" stroke-width="1.8"/>'
        f'<path d="M {x + 2} {y - 92} L {x + 2} {y - 14} L {x + 34} {y - 14} Z" fill="none" stroke="{color}" stroke-width="1.6"/>'
        f'<path d="M {x - 2} {y - 84} L {x - 2} {y - 14} L {x - 26} {y - 14} Z" fill="none" stroke="{color}" stroke-width="1.6"/>'
        f'<line x1="{x}" y1="{y - 96}" x2="{x + 12}" y2="{y - 104}" stroke="{accent}" stroke-width="1.6"/>'
        f'<line x1="{x - 18}" y1="{y + 12}" x2="{x + 18}" y2="{y + 12}" stroke="{accent}" stroke-width="1" opacity="0.5"/>'
        f"</g>"
    )


# ---------- 主视觉 ----------
def hero(dark: bool) -> str:
    w, h = 2400, 1200
    if dark:
        bg1, bg2 = "#18241D", DARK_DEEP
        ink, ink_soft = IVORY, "#BFB6A1"
        brass, frame_op = BRASS_LIGHT, 0.55
        glow_op = 0.30
    else:
        bg1, bg2 = PAPER, PAPER_DEEP
        ink, ink_soft = INK, INK_SOFT
        brass, frame_op = BRASS, 0.9
        glow_op = 0.55

    horizon = 1010
    stats = [
        (800, "EVERY THREE HOURS"),
        (1200, "REAL EGRESS CHECKS"),
        (1610, "ZERO SERVER COST"),
    ]
    stats_svg = "".join(label(x, 862, t, size=22, tracking=6, fill=ink_soft) for x, t in stats)
    stats_svg += (
        f'<line x1="1002" y1="838" x2="1002" y2="872" stroke="{brass}" stroke-width="1" opacity="0.5"/>'
        f'<line x1="1408" y1="838" x2="1408" y2="872" stroke="{brass}" stroke-width="1" opacity="0.5"/>'
    )

    sun = (
        f'<circle cx="1200" cy="{horizon}" r="300" fill="url(#sunGlow)" opacity="{glow_op}"/>'
        + diamond(1200, horizon, 6, fill=brass, opacity=0.9)
    )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="FreeHarbor 自由港">
<defs>
  <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="{bg1}"/>
    <stop offset="0.6" stop-color="{bg1}"/>
    <stop offset="1" stop-color="{bg2}"/>
  </linearGradient>
  <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="{brass}" stop-opacity="0.55"/>
    <stop offset="0.55" stop-color="{brass}" stop-opacity="0.16"/>
    <stop offset="1" stop-color="{brass}" stop-opacity="0"/>
  </radialGradient>
  {grain()}
</defs>
<rect width="{w}" height="{h}" fill="url(#paper)"/>
<rect width="{w}" height="{h}" filter="url(#grain)" opacity="1"/>

<!-- 右上角罗盘环 -->
<g opacity="{0.22 if dark else 0.16}" fill="none" stroke="{brass}" stroke-width="1.2">
  <circle cx="2200" cy="120" r="430"/>
  <circle cx="2200" cy="120" r="378"/>
  <circle cx="2200" cy="120" r="300" stroke-dasharray="1 9"/>
</g>

{sun}
<line x1="130" y1="{horizon}" x2="{w - 130}" y2="{horizon}" stroke="{ink}" stroke-width="1" opacity="0.28"/>
{waves(horizon, w, color=ink)}

{lighthouse(330, horizon, height=380, color=ink, accent=brass)}
{sailboat(1790, horizon, color=ink, accent=brass)}

{label(1200, 208, "THE FREE PORT · ESTABLISHED MMXXVI", size=25, tracking=15, fill=brass)}
{serif_text(1200, 442, "FREEHARBOR", size=200, tracking=22, fill=ink)}
{ornament(1200, 520, span=210, color=brass, opacity=0.8)}
{serif_text(1200, 620, "自由港 · 永久免费的节点订阅", size=52, tracking=8, fill=ink, family=CN_SERIF)}
{serif_text(1200, 694, "A quietly self-refreshing harbour of verified nodes.", size=34, tracking=0.5, fill=ink_soft, italic=True)}
{label(1200, 764, "每三小时自动刷新 · 真实出网验证 · 按延迟排序 · 零服务器成本", size=23, tracking=3, fill=ink_soft, family=CN_SERIF)}
{stats_svg}

{frame(w, h, color=brass, outer_op=frame_op, inner_op=frame_op * 0.45)}
</svg>
'''


# ---------- 三联画 ----------
def triptych() -> str:
    w, h = 2000, 820
    panels = [
        ("Ⅰ", "clock", "EVERY THREE HOURS", "The harbour refreshes itself.", "每三小时自动刷新，无需值守。"),
        ("Ⅱ", "seal", "REAL EGRESS CHECKS", "Every node is dialled before it earns a berth.", "每个节点先真实拨号，再获席位。"),
        ("Ⅲ", "globe", "TWO LANGUAGES", "Guides in Chinese and English, one port.", "中英双语图文教程，一座港。"),
    ]
    xs = [340, 1000, 1660]
    parts = [f'<rect width="{w}" height="{h}" fill="{PAPER}"/>', f'<rect width="{w}" height="{h}" filter="url(#grain)"/>']

    for cx, (num, icon, title, line, cn) in zip(xs, panels):
        parts.append(serif_text(cx, 214, num, size=64, tracking=2, fill=BRASS))
        parts.append(f'<line x1="{cx - 60}" y1="248" x2="{cx + 60}" y2="248" stroke="{BRASS}" stroke-width="1" opacity="0.55"/>')
        parts.append(icon_art(icon, cx, 360))
        parts.append(serif_text(cx, 540, title, size=34, tracking=4, fill=INK))
        parts.append(f'<line x1="{cx - 46}" y1="576" x2="{cx + 46}" y2="576" stroke="{BRASS}" stroke-width="1" opacity="0.5"/>')
        parts.append(serif_text(cx, 634, line, size=27, fill=INK_SOFT, italic=True))
        parts.append(label(cx, 700, cn, size=22, tracking=2, fill=OLIVE, family=CN_SERIF))

    # 两条竖向发丝线分栏
    for x in (668, 1332):
        parts.append(f'<line x1="{x}" y1="150" x2="{x}" y2="{h - 150}" stroke="{BRASS}" stroke-width="1" opacity="0.35"/>')

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="FreeHarbor 的三个承诺">
<defs>{grain(11)}</defs>
{''.join(parts)}
{frame(w, h, inset=44, color=BRASS, outer_op=0.75, inner_op=0.3)}
</svg>
'''


def icon_art(kind: str, cx: float, cy: float) -> str:
    """三联画的线稿图标，统一 2.2 描边、墨色，黄铜做点缀。"""
    g = f'<g transform="translate({cx} {cy})" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round">'
    if kind == "clock":
        g += (
            '<circle r="46"/>'
            '<path d="M 0 0 L 0 -28" />'
            '<path d="M 0 0 L 22 14" />'
            # 顶部回转箭头，暗示「自动刷新」
            f'<path d="M 40 -24 A 46 46 0 0 0 6 -45" stroke="{BRASS}"/>'
            f'<path d="M 2 -34 L 6 -47 L 18 -42" stroke="{BRASS}"/>'
            f'<circle r="3.2" fill="{BRASS}" stroke="none"/>'
        )
    elif kind == "seal":
        g += '<circle r="42"/>'
        g += '<path d="M -17 2 L -4 15 L 19 -13"/>'
        for i in range(12):
            import math

            a = math.radians(i * 30)
            x1, y1 = 54 * math.cos(a), 54 * math.sin(a)
            x2, y2 = 62 * math.cos(a), 62 * math.sin(a)
            g += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{BRASS}" stroke-width="1.4" opacity="0.8"/>'
    else:  # globe
        g += (
            '<circle r="46"/>'
            '<ellipse rx="18" ry="46"/>'
            f'<ellipse rx="34" ry="46" opacity="0.55"/>'
            f'<line x1="-46" y1="0" x2="46" y2="0" opacity="0.55"/>'
            f'<line x1="-40" y1="-22" x2="40" y2="-22" opacity="0.45"/>'
            f'<line x1="-40" y1="22" x2="40" y2="22" opacity="0.45"/>'
            f'<circle cx="46" cy="0" r="3.4" fill="{BRASS}" stroke="none"/>'
        )
    return g + "</g>"


# ---------- 分隔饰线 ----------
def divider() -> str:
    w, h = 2400, 140
    cy = h // 2
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="">
<g fill="none" stroke="{BRASS}" stroke-width="1">
  <line x1="140" y1="{cy}" x2="1130" y2="{cy}" opacity="0.5"/>
  <line x1="1270" y1="{cy}" x2="2260" y2="{cy}" opacity="0.5"/>
  <circle cx="140" cy="{cy}" r="2" fill="{BRASS}" stroke="none" opacity="0.7"/>
  <circle cx="2260" cy="{cy}" r="2" fill="{BRASS}" stroke="none" opacity="0.7"/>
  <path d="M 1180 {cy} L 1200 {cy - 12} L 1220 {cy} L 1200 {cy + 12} Z" opacity="0.9"/>
  <path d="M 1188 {cy} L 1200 {cy - 4.5} L 1212 {cy} L 1200 {cy + 4.5} Z" opacity="0.6"/>
</g>
<path d="M 1200 {cy - 24} L 1204 {cy} L 1200 {cy + 24} L 1196 {cy} Z" fill="{BRASS}" opacity="0.85"/>
</svg>
'''


# ---------- 题词牌 ----------
def quote() -> str:
    w, h = 2400, 720
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="题词">
<defs>{grain(23)}
  <radialGradient id="vign" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0.55" stop-color="{PAPER}" stop-opacity="0"/>
    <stop offset="1" stop-color="{MIST}" stop-opacity="0.35"/>
  </radialGradient>
</defs>
<rect width="{w}" height="{h}" fill="{PAPER}"/>
<rect width="{w}" height="{h}" fill="url(#vign)"/>
<rect width="{w}" height="{h}" filter="url(#grain)"/>
{ornament(1200, 232, span=170, color=BRASS, opacity=0.7)}
{serif_text(1200, 372, "“A harbour keeps no record", size=64, fill=INK, italic=True)}
{serif_text(1200, 458, "of the ships it shelters.”", size=64, fill=INK, italic=True)}
{ornament(1200, 520, span=120, color=BRASS, opacity=0.55)}
{label(1200, 596, "港不记舟 · 只留灯", size=28, tracking=5, fill=OLIVE, family=CN_SERIF)}
{label(1200, 656, "THE FREE PORT · 自由港", size=19, tracking=12, fill=BRASS)}
</svg>
'''


# ---------- 落款 ----------
def footer(dark: bool) -> str:
    """浅色主题用墨底落款；深色主题反过来用纸底，像书末的版权页。"""
    w, h = 2400, 520
    bg, fg, sub, brass = (DARK, IVORY, MIST, BRASS_LIGHT) if dark else (PAPER, INK, INK_SOFT, BRASS)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="FreeHarbor 落款">
<defs>{grain(31)}</defs>
<rect width="{w}" height="{h}" fill="{bg}"/>
<rect width="{w}" height="{h}" filter="url(#grain)"/>
{frame(w, h, inset=48, color=brass, outer_op=0.6, inner_op=0.28)}
{serif_text(1200, 214, "愿风常顺 · 愿网常通", size=56, tracking=10, fill=fg, family=CN_SERIF)}
{ornament(1200, 268, span=150, color=brass, opacity=0.85)}
{label(1200, 336, "FAIR WINDS AND FOLLOWING SEAS", size=21, tracking=11, fill=sub)}
{label(1200, 404, "FREEHARBOR · THE FREE PORT", size=24, tracking=14, fill=brass)}
</svg>
'''


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    files = {
        "hero-light.svg": hero(dark=False),
        "hero-dark.svg": hero(dark=True),
        "triptych.svg": triptych(),
        "divider.svg": divider(),
        "quote.svg": quote(),
        "footer-light.svg": footer(dark=True),   # 墨底，配浅色主题
        "footer-dark.svg": footer(dark=False),   # 纸底，配深色主题
    }
    for name, svg in files.items():
        (OUT / name).write_text(svg, encoding="utf-8")
        print(f"wrote assets/brand/{name}")


if __name__ == "__main__":
    main()
