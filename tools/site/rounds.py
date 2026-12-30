"""The five levels, as the Eglur building: its own three rounds, and two more built about them (Toby, 30 December 2026: "I don't like the stacked 5 layers
imagery. Use the Eglur building with additional rounds"). The building itself is drawn by building/site.ts (rounds). Here are the names, and the same
five rounds from above, very small, for beside a level's name on a phone. Seen from above, they are the mark."""
NAMES = ["The official record", "Step by step", "The office’s memory", "The next draft", "Checks and security"]
N = len(NAMES)
RADII = [15, 22.5, 30, 37.5, 45]
def plan(on):
    """The rounds from above: all of them touch where the dot stands. Those so far are drawn, and the one being told about is the strongest."""
    return '<svg class="plan" viewBox="0 0 96 100" aria-hidden="true">' + "".join(f'<circle cx="48" cy="{95 - r:g}" r="{r:g}"{" class=" + chr(34) + ("on" if k == on else "so-far") + chr(34) if k <= on else ""}/>' for k, r in reversed(list(enumerate(RADII)))) + '<circle class="you" cx="48" cy="95" r="5"/></svg>'
