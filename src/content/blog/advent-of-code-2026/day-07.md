---
title: 'Day 7'
description: 'Regex has once again saved me'
pubDate: 'Dec 7, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

Math was once again kinda useful!

![Day 7 solve times](../../../assets/aoc-2026-day-07-time.png)


## Part 1

The Elves forgot the shovel, so we have to find the emergency backup one. The problem describes 2D locations in three ways:

| Instruction | Meaning |
| --- | --- |
| `X is at 123,456` | X is at `123,456` |
| `Y is -2,+8 from X` | Start at X and move `-2,+8` |
| `Z is between X and Y` | Z is exactly halfway between X and Y |

Here's the example:

```
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
```

We need the coordinates of `SHOVEL`, which is `10185,13797` here. There are also lots of lines that have nothing to do with the shovel. Look at `G is +0,-0 from H`, where `H` is never defined.

### Approach

The puzzle basically spells out the solution. Start at `SHOVEL` and work backwards, finding each location only when you need it. That's a recursive function, and adding `@cache` means we never work out the same spot twice:

```python
def locate(rules, name):
    @cache
    def pos(n):
        r = rules[n]
        if r[0] == "at":
            return Fraction(r[1]), Fraction(r[2])
        if r[0] == "from":
            x, y = pos(r[3])
            return x + r[1], y + r[2]
        (ax, ay), (bx, by) = pos(r[1]), pos(r[2])
        return (ax + bx) / 2, (ay + by) / 2
    return pos(name)
```

Since we only follow what `SHOVEL` actually needs, the unrelated lines (like `G` and the missing `H`) never get looked at.

> I used `Fraction` again so that halving an odd number stays exact instead of turning into a float.

## Part 2

We found the shovel! But the Elves also don't know where the barrel is buried. All they remember is that it's under a giant **X**. And sure enough, the input has this line:

```
X is +432,-120 from RWCSRS
```

Follow the chain:

```
X is +432,-120 from RWCSRS
RWCSRS is +171,+108 from BRPJC
BRPJC is ... nowhere
```

`BRPJC` never gets a location of its own. To make it worse, some names are defined more than once, and my Part 1 parser just overwrote the earlier definitions. So following the chain doesn't work anymore.

### It's just algebra

The way out is to stop treating each line as an instruction and to instead start treating it as an equation. If $A$ is a location, then:

$$
\begin{aligned}
\texttt{A is at 1,2} &\implies A = (1, 2) \\
\texttt{B is +1,-2 from A} &\implies B - A = (1, -2) \\
\texttt{C is between A and B} &\implies 2C - A - B = (0, 0)
\end{aligned}
$$

That "between" one works both ways. If we know $C$ and $A$, then $B = 2C - A$, so `BRPJC` *can* be worked out. It just has to come from the other side of some other equation.

My input had 794 equations with 889 different names, so not every location can be pinned down. But we don't need every location, only `X`.

### Gaussian elimination

This is the same elimination you do for a 2x2 system except this is with a few more variables.

1. Remove any name that's already "owned" by an earlier equation, by subtracting that equation away.
2. If there's a name left, let it own this equation, scale it so its coefficient is $1$, and remove it from every earlier equation.

Once an equation only has its owner left, we know that location. Both $x$ and $y$ use the same coefficients, so I keep them together. I store them in the same dictionary under the keys `"x"` and `"y"`, so one small helper can do all the subtracting:

```python
# a - t*b 
# dropping anything that becomes 0
def sub(a, b, t):
    return {k: v for k in a.keys() | b.keys() if (v := a.get(k, 0) - t * b.get(k, 0))}
```

Every name is in capitals, and the number of names on a line tells you which kind of line it is (1 for "at", 2 for "from", 3 for "between"):

```python
def locate(text: str, name: str) -> str:
    owned = {}
    for line in text.strip().splitlines():
        names = re.findall(r"[A-Z]+", line)
        eq = Counter()
        for n in names[1:]:
            eq[n] -= 1
        eq[names[0]] += max(1, len(names) - 1)
        eq["x"], eq["y"] = map(int, re.findall(r"[+-]?\d+", line) or (0, 0))

        for k in [k for k in eq if k in owned]:
            eq = sub(eq, owned[k], eq[k])
        unknowns = [k for k in eq if k.isupper()]
        if not unknowns:
            continue
        p = unknowns[0]
        c = Fraction(eq[p])
        eq = {k: v / c for k, v in eq.items()}
        for k, o in owned.items():
            if p in o:
                owned[k] = sub(o, eq, o[p])
        owned[p] = eq

    o = owned[name]
    assert [k for k in o if k.isupper()] == [name], f"{name} can't be pinned down"
    return f"{o.get('x', 0)},{o.get('y', 0)}"
```

The nice part is that this also solves Part 1. `SHOVEL` is just another name, so both parts are one line each:

```python
def solve_part1(text): return locate(text, "SHOVEL")
def solve_part2(text): return locate(text, "X")
```

> At first I rebuilt *every* saved equation at each step, which took about 4 seconds. Only touching the equations that actually contain the new name brought it down to 0.06 seconds.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day7/main.py)
