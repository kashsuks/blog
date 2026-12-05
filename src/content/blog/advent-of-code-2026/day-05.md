---
title: 'Day 5'
description: 'Every number a very fancy microwave can show'
pubDate: 'Dec 5, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

Regex saved my time but it made me lost my sanity! Now, would I suggest you learn regex because it's useful? Yes! But it absolutely does not keep you sane. If you would like to learn more (and understand this solution) you should totally take a look at [Regex Crossword](https://regexcrossword.com/).

![Day 5 solve times: Part 1 in 00:08:23, Part 2 in 00:11:07](../../../assets/aoc-2026-day-05-time.png)

## Part 1

The Elves have a fancy microwave with some odd buttons. The screen starts at `0`, and each button changes the number on it:

| Button | What it does | Example |
| --- | --- | --- |
| `[A]` | Adds the digits `A` to the end (replaces a `0`) | `12` → `[3]` → `123` |
| `[*A]` | Multiplies by `A` | `123` → `[*11]` → `1353` |
| `[/A]` | Divides by `A`, rounded down | `118` → `[/7]` → `16` |
| `[A->B]` | Replaces every `A` with `B` | `101` → `[1->8]` → `808` |
| `[oct]` | Rewrites the number in octal | `123` → `[oct]` → `173` |
| `[bksp]` | Deletes the last digit | `26` → `[bksp]` → `2` |

We have to find every number you can reach with **at most three** presses and add up the distinct ones.

### Approach

We first make one function that takes a button label and the current number and returns the new number:

```python
def press(button: str, n: int) -> int:
    if button == "oct":
        return int(oct(n)[2:])
    if button == "bksp":
        return n // 10
    if button.startswith("*"):
        return n * int(button[1:])
    if button.startswith("/"):
        return n // int(button[1:])
    if "->" in button:
        a, b = button.split("->")
        return int(str(n).replace(a, b) or 0)
    if n == 0:
        return int(button)
    return int(str(n) + button)
```

A few things here do more work than they look like they do:

- `oct(n)` gives `'0o173'`, so `[2:]` cuts off the prefix and `int(...)` reads the octal digits as a normal number.
- Backspace is just `n // 10`, and since `7 // 10 == 0` the "one digit left becomes 0" rule comes for free.
- Replacing digits can leave leading zeros (`10` with `[1->0]` gives `"00"`). And we turn the string back into `int` to fix this
- The order of the checks matters. A `[A]` button is just digits, so it has to be the last case or it would overlap with others

Then I start from `{0}` and press every button on every number I can currently reach, three times. I keep a set of everything seen along the way, because "at most three" includes zero, one and two presses too:

```python
def reachable(text: str, presses: int) -> set[int]:
    buttons = re.findall(r"\[([^\]]+)\]", text)
    seen = {0}
    frontier = {0}
    for _ in range(presses):
        frontier = {press(b, n) for n in frontier for b in buttons}
        seen |= frontier
    return seen
```

The regex grabs whatever is between each pair of square brackets, so `buttons` ends up as plain strings like `["9", "*9", "/2", "1->9", "oct", "bksp"]`.

> With `b` buttons there are at most $b^{3}$ sequences, and using a set means duplicates get thrown away at each step. This means that the example only reaches 22 different numbers.

## Part 2

Now the Elves can press as many times as they want, but the screen can only show **four digits**. If a press would make the number bigger than that, the button does nothing.

### Approach

"Does nothing" means a press past `9999` never leads anywhere new, so I can just skip it. That leaves at most 10,000 numbers the screen can show, which makes this a plain graph search where each number is a node, and each button press is an edge to another number.

```python
def solve_part2(text: str) -> int:
    buttons = re.findall(r"\[([^\]]+)\]", text)
    seen = {0}
    stack = [0]
    while stack:
        n = stack.pop()
        for b in buttons:
            m = press(b, n)
            if m <= 9999 and m not in seen:
                seen.add(m)
                stack.append(m)
    return sum(seen)
```

We only need to know which numbers can be reached, so the order of the search doesn't matter. A stack DFS works just as well as a queue here. Every number goes on the stack at most once, so the whole search is at most `10,000 x b` presses and finishes instantly.

> In part 1 the three-press limit is what stops the search. In part 2 there's no press limit, so without the four-digit cap `[*9]` alone would keep going forever. The cap is what makes this search end.

### Alternate Approach

This approach was suggested by [Susan](https://github.com/uselesslyuseful). Thanks Susan! 

Instead of a stack, this uses a breadth-first search (BFS) with a `deque` as a queue:

```python
from collections import deque

visited = {0}
queue = deque([0])

while queue:
    curr = queue.popleft()
    for instr in instructions:
        nxt = helper(instr, curr)
        if 0 <= nxt <= 9999 and nxt not in visited:
            visited.add(nxt)
            queue.append(nxt)

print(sum(visited))
```

The only real difference is which number gets looked at next. `popleft()` takes the *oldest* number in the queue, while my `pop()` takes the *newest* one on the stack. So with BFS we can find every number that takes one press, then every number that takes two, and so on. 

For this problem that doesn't change the answer, since both visit every reachable number exactly once and we only add them up at the end. BFS would be the one to pick if you also wanted the fewest presses to reach each number.

> A `deque` is used instead of a normal list because `list.pop(0)` has to shift every other item over, while `deque.popleft()` is instant. With at most 10,000 numbers, either would be fast enough here.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day5/main.py)
