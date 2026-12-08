---
title: 'Day 8'
description: 'Finding a letter in a string that is way too big to build'
pubDate: 'Dec 8, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: true
---

This one was pretty simple because it's very similar to [Codeforces 1705C](https://codeforces.com/problemset/problem/1705/C) and [USACO's Secret Cow Code](https://usaco.org/index.php?page=viewproblem2&cpid=692). In all three, the string gets too big to build, so you find a letter by tracing it back to where it was copied from.

Today time

![Day 8 solve times: Part 1 in 00:08:27, Part 2 in 00:09:50](../../../assets/aoc-2026-day-08-time.png)

## Part 1

To get into the neutrino collector, we need a password. The Elves generate it from a **seed** string, a **password start** and a **password length**:

```
Seed: abcde
Password start: 60
Password length: 8
```

The seed gets extended over a series of steps. On step $N$, take the $N$ letters starting at the $N$th letter, reverse them, and stick them on the end:

```
Step 1:  abcde        -> abcdea         (copy "a")
Step 2:  abcdea       -> abcdeacb       (copy "bc", reversed)
Step 3:  abcdeacb     -> abcdeacbedc    (copy "cde", reversed)
...
```

Keep going until the string is long enough, then read 8 letters starting at letter 60. In the example that's `dceacbed`.

### Brute force

The obvious solution is to just do what it says:

```python
s, n = seed, 1
while len(s) < start + length:
    s += s[n - 1 : 2 * n - 1][::-1]
    n += 1
```


## Part 2

The password didn't pass, because the Elves forgot to mention that you need to add $100\,000\,000\,000\,000$ to the password start.

Each step only adds $N$ letters, so after $k$ steps the string has

$$
L_k = L_0 + \frac{k(k+1)}{2}
$$

letters, where $L_0$ is the seed length. Reaching letter $10^{14}$ takes about 14 million steps and a string that's about 100 TB. So brute force is CLEARLY not going to work.

### Walking backwards

The important thing is that every letter after the seed is a **copy** of some earlier letter. So instead of building the string, we can ask *where did this letter get copied from?* and keep asking until we land inside the seed.

Using 0-indexed positions, say letter $p$ was written during step $n$, at offset $j$ in that step's block. Step $n$ copied positions $n-1$ through $2n-2$ in reverse, so offset $j$ came from

$$
p' = 2n - 2 - j
$$

To find $n$ and $j$, let $q = p - L_0$ be how far past the seed we are. The steps before step $n$ wrote $\frac{m(m+1)}{2}$ letters in total, where $m = n - 1$ is the biggest number with $\frac{m(m+1)}{2} \le q$. Solving that quadratic gives

$$
m = \left\lfloor \frac{\sqrt{8q + 1} - 1}{2} \right\rfloor, \qquad j = q - \frac{m(m+1)}{2}
$$

`math.isqrt` does the square root on integers, so there's no float rounding even with huge numbers

```python
def char_at(seed: str, p: int) -> str:
    L0 = len(seed)
    while p >= L0:
        q = p - L0
        m = (isqrt(8 * q + 1) - 1) // 2  # last full step: m(m+1)/2 <= q
        n, j = m + 1, q - m * (m + 1) // 2
        p = 2 * n - 2 - j
    return seed[p]
```

Here's letter 60 from the example (1-indexed):

```
60 -> 10 -> 4  = "d"
```

Letter 60 was copied from letter 10, which was copied from letter 4 in the seed.

### Why it's so fast

A letter near position $\frac{n^2}{2}$ jumps back to about $2n$, so every hop takes roughly a square root. Even letter $100\,000\,000\,000\,060$ only needs six hops:

```
100000000000060 -> 26534397 -> 12148 -> 259 -> 45 -> 14 -> 5  = "e"
```

That's $O(\log \log p)$ hops per letter, so the start value barely matters.

Both parts are now the same thing, and Part 2 just ends up shifting the start:

```python
def solve_part1(text: str) -> str:
    seed, start, length = parse(text)
    return "".join(char_at(seed, p) for p in range(start - 1, start - 1 + length))

def solve_part2(text: str) -> str:
    seed, start, length = parse(text)
    start += 100_000_000_000_000
    return "".join(char_at(seed, p) for p in range(start - 1, start - 1 + length))
```

The whole thing runs in about 0.02 seconds, and most of that is starting Python.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day8/main.py)
