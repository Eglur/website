"""The seven levels, drawn as one building of seven floors, in the hand of the front page's (building/hall.ts). Six are round halls with level
walls, a small gap between one and the next; the seventh has the building's own sloping roof line. Each is a pale floor with a wall of fine
upright lines round it: the far side seen through the near one, and a little lighter. Worked out here once, and drawn as SVG."""
import math

NAMES = ["Language models", "Research", "The official record", "The office’s memory", "Rules and forms", "The workspace", "Security and checks"]
WIDE, HIGH = 600, 636        # the drawing's own measure
X, Y = 196, 590              # the middle of the lowest floor
ACROSS = [146, 145, 144, 184, 142, 141, 140]  # half as wide as each floor's wall is; the fourth, the office's memory, is the widest
STOREY, WALL, SLAB, LEDGE, ROOF = 72, 62, 5, 7, (24, 98)  # what is left between WALL and STOREY is the gap; ROOF is how high the top floor's wall stands at the front, and at the back
DOWN = math.sin(.19)         # how far one looks down on it
FACES = .3                   # where the dot stands on each floor: a little to the left of the front
NAMES_AT = 424               # where the names begin

def at(k, a, up=0):
    """A place on a floor's wall: how far round from where the dot stands, and how high."""
    return X + ACROSS[k] * math.sin(a - FACES), Y - k * STOREY + ACROSS[k] * math.cos(a - FACES) * DOWN - up
def high(k, a): return WALL if k < 6 else ROOF[0] + (ROOF[1] - ROOF[0]) * ((1 - math.cos(a)) / 2) ** 1.06
def n(v): t = f"{v:.1f}".removesuffix(".0"); return "0" if t in ("-0", "0") else t
def move(p): return f"M{n(p[0])} {n(p[1])}"
def bend(points):
    """A smooth line through points, as the difference from one to the next. The first and the last are not on it: they say how it comes in and goes out."""
    d = ""
    for a, b, c, e in zip(points, points[1:], points[2:], points[3:]):
        d += "c" + " ".join(n(v) for v in ((c[0] - a[0]) / 6, (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6 - b[0], c[1] - (e[1] - b[1]) / 6 - b[1], c[0] - b[0], c[1] - b[1]))
    return d
def span(a, b, many, more=0): return [a + (b - a) * i / many for i in range(-more, many + 1 + more)]
def roof(k, part, many): return [at(k, a, high(k, a)) for a in span(*part, many, 1)]
NEAR = (FACES - math.pi / 2, FACES + math.pi / 2); FAR = (NEAR[0], NEAR[0] - math.pi)  # both from the left side to the right, by the front and by the back

# The building's own colours, from its side in the light to its side in shade. The light comes from the left, a little in front.
GLASS = [(0, (96, 178, 165)), (.35, (160, 217, 207)), (1, (230, 248, 244))]; LINE = [(0, (22, 92, 82)), (.5, (44, 130, 116)), (1, (92, 178, 164))]
def shade(of, light):
    i = next((i for i in range(1, len(of) - 1) if light <= of[i][0]), len(of) - 1); (a, p), (b, q) = of[i - 1], of[i]; k = max(0, min(1, (light - a) / (b - a)))
    return "#" + "".join(f"{round(u + (v - u) * k):02x}" for u, v in zip(p, q))
def light(name, of, lit, clear):
    return f'<linearGradient id="{name}">' + "".join(f'<stop offset="{n(x * 100)}%" stop-color="{shade(of, lit(x))}" stop-opacity="{clear}"/>' for x in (0, .12, .28, .5, .74, .9, 1)) + '</linearGradient>'
def front(x): return .5 * max(0, math.cos(math.asin(2 * x - 1) + .75))
def back(x): return .34 + .6 * (1 - x)
DEFS = "<defs>" + light("far", GLASS, back, .74) + light("far-line", LINE, back, .62) + light("near", GLASS, front, .62) + light("near-line", LINE, front, .84) + '''<radialGradient id="ball" cx=".31" cy=".27" r=".78"><stop offset="0" stop-color="#d6f4ee"/><stop offset=".24" stop-color="#b0e4da"/><stop offset=".56" stop-color="#8fd1c6"/><stop offset=".82" stop-color="#68b2a6"/><stop offset="1" stop-color="#428e82"/></radialGradient><radialGradient id="under"><stop offset="0" stop-color="#10463e" stop-opacity=".46"/><stop offset="1" stop-color="#10463e" stop-opacity="0"/></radialGradient></defs>'''

def ground(k, thick=SLAB):
    """The floor itself: its edge, and what one stands on."""
    r = ACROSS[k] + LEDGE; y, low = Y - k * STOREY, r * DOWN
    return f'<path class="slab" d="M{X - r} {n(y)}v{thick}a{r} {n(low)} 0 0 0 {2 * r} 0v-{thick}z"/><ellipse class="plate" cx="{X}" cy="{n(y)}" rx="{r}" ry="{n(low)}"/>'
def wall(k, name, part, sweep, step=3.75):
    r = ACROSS[k]; a, b = at(k, part[0]), at(k, part[1]); level = k < 6
    ends = (at(k, part[0], high(k, part[0])), at(k, part[1], high(k, part[1])))
    arc = lambda p, way: f"A{r} {n(r * DOWN)} 0 0 {way} {n(p[0])} {n(p[1])}"
    head = roof(k, part, 9)
    rim = move(ends[0]) + (arc(ends[1], sweep) if level else bend(head)); back_ = arc(ends[0], 1 - sweep) if level else bend(head[::-1])
    lines = "".join(f"{move(at(k, t))}v{n(-high(k, t))}" for t in span(*part, round(180 / step))[1:-1] if high(k, t) > 1.5)
    return f'<path class="glass" fill="url(#{name})" d="{move(a)}{arc(b, sweep)}L{move(ends[1])[1:]}{back_}z"/><path class="lines" stroke="url(#{name}-line)" d="{lines}"/><path class="rim" d="{rim}"/>'
def middle(k): return Y - k * STOREY - 24  # where a floor's name stands
def stands(k): x, y = at(k, 0); return x - LEDGE * .5 * math.sin(FACES), y + LEDGE * .5 * DOWN - 7  # where the dot does
FLOORS = "".join(f'<g class="floor">{ground(k)}<g class="far">{wall(k, "far", FAR, 1)}</g><g class="near">{wall(k, "near", NEAR, 0)}</g><path class="to" d="M{X + ACROSS[k] + LEDGE + 9} {middle(k)}H{NAMES_AT - 12}"/></g>' for k in range(7))
PLACES = " ".join(f"{n(stands(k)[0] - stands(0)[0])},{n(stands(k)[1] - stands(0)[1])}" for k in range(7))  # how far the dot goes, to each floor
TOWER = f'<svg class="drawn" viewBox="0 0 {WIDE} {HIGH}" aria-hidden="true">{DEFS}{FLOORS}<g class="you" data-stands="{PLACES}"><ellipse cx="{n(stands(0)[0] + 7)}" cy="{n(stands(0)[1] + 11)}" rx="21" ry="5" fill="url(#under)"/><circle cx="{n(stands(0)[0])}" cy="{n(stands(0)[1])}" r="12" fill="url(#ball)"/></g></svg>'

# The same seven floors, very small, for beside a level's name on a phone. Each is drawn once, and used by all seven.
def small(k):
    a, b = at(k, NEAR[0], high(k, NEAR[0])), at(k, NEAR[1], high(k, NEAR[1])); r = ACROSS[k]; low = n(r * DOWN); head = roof(k, FAR, 6)
    top = f"A{r} {low} 0 0 1 {n(b[0])} {n(b[1])}" if k < 6 else bend(head)
    return f'<path id="s{k + 1}" d="{move(at(k, NEAR[0]))}L{move(a)[1:]}{top}L{move(at(k, NEAR[1]))[1:]}A{r} {low} 0 0 1 {n(at(k, NEAR[0])[0])} {n(at(k, NEAR[0])[1])}z"/>'
SMALL = '<svg class="once" aria-hidden="true"><defs>' + "".join(small(k) for k in range(7)) + '</defs></svg>'
def stack(on): return f'<svg class="stack" viewBox="6 20 380 606" aria-hidden="true">' + "".join(f'<use href="#s{k + 1}"{" class=" + chr(34) + "on" + chr(34) if k == on else ""}/>' for k in range(7)) + '</svg>'
