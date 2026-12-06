---
title: 'Day 6'
description: 'Wow math is actually kinda useful'
pubDate: 'Dec 6, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

You can get most of the way with nothing more than BFS and a bit of counting (ideally).

![Day 6 solve times: Part 1 in 00:05:19, Part 2 in 00:18:32](../../../assets/aoc-2026-day-06-time.png)

## Part 1

The airfield's new lighting system is a square grid of lights, where each light is wired to the lights directly above, below, left and right of it. The problem is that it's all tangled up, and the instruction manual only tells us which lights are connected:

```
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
```

`5-7,6,2` means light 5 is wired to 7, 6 and 2. Connections go both ways, so `1-2` is the same as `2-1`. When untangled, the example looks like this:

```
4--9--2
|  |  |
1--6--5
|  |  |
3--8--7
```

We need the ID of the light in the exact middle of the grid, which is `6` here.

### Approach

First I turn the manual into an adjacency list, adding every wire in both directions:

```python
def parse(text: str) -> dict[str, set[str]]:
    graph = defaultdict(set)
    for line in text.strip().splitlines():
        light, rest = line.split("-")
        for other in rest.split(","):
            a, b = light.strip(), other.strip()
            graph[a].add(b)
            graph[b].add(a)
    return graph
```

My first thought was to rebuild the whole grid, but we don't actually need it for this part. Two things can help us here

- The **corners** are the only lights with exactly two wires. Edge lights have three and inside lights have four.
- The **middle** light is the only one that's the same number of steps away from all four corners.

So I run a BFS from each corner to get every light's distance from it, then look for the light whose four distances are all equal:

```python
def solve_part1(text: str) -> int:
    graph = parse(text)
    if len(graph) == 1:
        return int(next(iter(graph)))

    corners = [n for n in graph if len(graph[n]) == 2]
    dists = [bfs(graph, c) for c in corners]

    for n in graph:
        if len({d[n] for d in dists}) == 1:
            return int(n)
```

`bfs` is a normal queue BFS that returns a `{light: distance}` dictionary. Putting the four distances into a set and checking that its size is `1` is a quick way to check they're all the same.

> In the example, `6` is 2 steps from each of `4`, `2`, `3` and `7`. Every other light is closer to some corners than others.

## Part 2

Now the Elves need to place the grid at real coordinates. Wired lights are all the same distance apart and the wires form squares, but the grid can be rotated and flipped. To line it up, three lights have to go at fixed spots (which we end up setting as constants):

| Light | Coordinates |
| --- | --- |
| 1 | `47,30` |
| 2 | `29,59` |
| 3 | `56,35` |

And in code this looks like

```python
ANCHORS = {"1": (47, 30), "2": (29, 59), "3": (56, 35)}
```

Once those three are in place, we need the coordinates of light `2026`.

### Rebuilding the grid

This time we do need every light's row and column. I pick one corner `A`, and then a corner `B` on the **same edge** as `A`. That's the corner exactly `n - 1` steps away (the opposite corner is `2(n - 1)` away).

If a light is in row $r$ and column $c$, with `A` at the top left and `B` at the top right, then:

$$
d_A = r + c \qquad d_B = r + (n - 1 - c)
$$

We have two equations and two unknowns, so we can solve for both (system of equations!):

$$
c = \frac{d_A - d_B + n - 1}{2} \qquad r = d_A - c
$$

```python
def grid_positions(graph):
    n = isqrt(len(graph))
    corners = [x for x in graph if len(graph[x]) == 2]
    a = corners[0]
    da = bfs(graph, a)

    # corner on the same edge
    b = next(c for c in corners[1:] if da[c] == n - 1)
    db = bfs(graph, b)

    pos = {}
    for x in graph:
        col = (da[x] - db[x] + n - 1) // 2
        pos[x] = (col, da[x] - col)
    return pos
```

We don't know which way round this grid is, but that's fine since the next step deals with the rotation anyway

### Lining it up

Look at the anchors before writing any code. Going from light 1 to light 3 is a jump of `(9, 5)`, which isn't straight along either axis. So the grid isn't just turned by 90°. It's tilted at some odd angle and then stretched.

There is an alternate solution that uses complex numbers (see the [alternate approach](#alternate-approach) below). It does work but also adds a bit more complexity than is needed.

The simpler way to think about it is that moving one column over always shifts a light by the same vector $\vec{u}$, and moving one row down always shifts it by another vector $\vec{v}$. So every light lands at:

$$
\text{position} = P_1 + c\,\vec{u} + r\,\vec{v}
$$

where $(c, r)$ is the light's grid offset from light 1. We don't know $\vec{u}$ and $\vec{v}$, but lights 2 and 3 give us two equations:

$$
\vec{d_2} = c_2\,\vec{u} + r_2\,\vec{v} \qquad \vec{d_3} = c_3\,\vec{u} + r_3\,\vec{v}
$$

That's a 2x2 system, so we can use [Cramer's rule](https://en.wikipedia.org/wiki/Cramer%27s_rule):

```python
def solve_part2(text: str) -> str:
    pos = grid_positions(parse(text))
    t1 = ANCHORS["1"]

    def rel(k):
        return (pos[k][0] - pos["1"][0], pos[k][1] - pos["1"][1])

    (c2, r2), (c3, r3) = rel("2"), rel("3")
    d2 = (ANCHORS["2"][0] - t1[0], ANCHORS["2"][1] - t1[1])
    d3 = (ANCHORS["3"][0] - t1[0], ANCHORS["3"][1] - t1[1])

    det = c2 * r3 - c3 * r2
    u = [Fraction(r3 * d2[i] - r2 * d3[i], det) for i in (0, 1)]
    v = [Fraction(c2 * d3[i] - c3 * d2[i], det) for i in (0, 1)]

    c, r = rel("2026")
    return f"{t1[0] + c * u[0] + r * v[0]},{t1[1] + c * u[1] + r * v[1]}"
```

The nice part is that there's no special case for flipping. A mirrored grid just means $\vec{u}$ and $\vec{v}$ come out in the other order around the circle, and the equations handle that on their own.

> I used `Fraction` instead of floats so we can stay exact. With floats you can end up with something like `33.00000000000001` instead of `33`.

### Alternate Approach

I ended up thinking of this method afterwards since it did seem somewhat similar to [AoC 2020 Day 12](https://adventofcode.com/2020/day/12). It treats every point as a complex number $x + yi$, because multiplying by a complex number $k$ does two things at once

- it *rotates* the point by the angle of $k$
- it *scales* the point by the length of $k$

If $z$ is a light's grid offset from light 1, then its real position is $P_1 + k\,z$. And we can then derive $k$ from light 2

$$
k = \frac{P_2 - P_1}{z_2}
$$

The only catch is that multiplying by $k$ can rotate but can never mirror. So I try the grid as it is and the grid flipped upside down, and keep whichever one also puts light 3 in the right spot.

Python has a built-in `complex` type, but it uses floats, and that check against light 3 needs exact equality. So I wrote two small helpers that work on `(x, y)` tuples with `Fraction`s instead:

```python
def cdiv(a, b):
    d = b[0] ** 2 + b[1] ** 2
    return (Fraction(a[0] * b[0] + a[1] * b[1], d),
            Fraction(a[1] * b[0] - a[0] * b[1], d))

def cmul(a, b):
    return (a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0])
```

`cmul` is the usual FOIL expansion with $i^2 = -1$. `cdiv` multiplies the top and bottom by the conjugate of `b`, which turns the bottom into the plain number $b_0^2 + b_1^2$.

```python
def solve_part2(text: str) -> str:
    pos = grid_positions(parse(text))
    t1 = ANCHORS["1"]
    for flip in (False, True):
        def rel(k):
            x, y = pos[k][0] - pos["1"][0], pos[k][1] - pos["1"][1]
            return (x, -y) if flip else (x, y)

        # rotation + scale that sends light 2 to its spot
        k = cdiv((ANCHORS["2"][0] - t1[0], ANCHORS["2"][1] - t1[1]), rel("2"))

        def place(name):
            x, y = cmul(k, rel(name))
            return (t1[0] + x, t1[1] + y)

        # light 3 tells us whether this flip is the right one
        if place("3") == ANCHORS["3"]:
            x, y = place("2026")
            return f"{x},{y}"
```

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day6/main.py)
