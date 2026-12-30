"""The seven layers, as the Eglur building, from the outermost round in: its own three rounds, three more built about them, and the dot, which is the person (Toby, 30 December 2026: "I don't like the stacked 5 layers
imagery. Use the Eglur building with additional rounds"). The building itself is drawn by building/site.ts (rounds). Here are the names, and the same
six rounds from above, very small, for beside a layer's name on a phone. Seen from above, they are the mark."""
NAMES = ["Sources", "Evidence", "Memory", "Research", "Checks", "The office", "You"]
N = len(NAMES)
RADII = [45.5, 39, 32.5, 26, 19.5, 13]
def plan(on):
    """The rounds from above: all of them touch where the dot stands. Those so far are drawn, and the one being told about is the strongest: last of all, the dot."""
    of = lambda k: "on" if k == on else "so-far" if k < on else ""
    return '<svg class="plan" viewBox="0 0 96 100" aria-hidden="true">' + "".join(f'<circle cx="48" cy="{95 - r:g}" r="{r:g}"{" class=" + chr(34) + of(k) + chr(34) if of(k) else ""}/>' for k, r in enumerate(RADII)) + f'<circle class="you{" told" if on == len(RADII) else ""}" cx="48" cy="95" r="{9 if on == len(RADII) else 5}"/></svg>'
