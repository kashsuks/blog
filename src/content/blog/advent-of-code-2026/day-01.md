---
title: 'Day 1'
description: 'Finding the most and least common IDs in a list'
pubDate: 'Dec 1, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

## Part 1

The input is a list of container IDs, one per line. Find the three IDs that appear most often and multiply them together.

### Approach

Count how many times each ID appears, take the top three, and multiply them. Python's `Counter` does most of the work: `most_common(3)` returns the three most frequent IDs with their counts.

## Part 2

Same list, but now we want the three IDs that appear *least* often.

`Counter` has no "least common" method, so I sort the `(id, count)` pairs by count, smallest first, and take the first three.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day1/main.py)

```python
from collections import Counter
from math import prod
from pathlib import Path

def solve(text: str) -> int:
    ids = [int(line) for line in text.split()]
    top3 = Counter(ids).most_common(3)
    return prod(id_ for id_, _ in top3)

def solve2(text: str) -> int:
    counts = Counter(int(line) for line in text.split())
    least = sorted(counts.items(), key=lambda pair: pair[1])[:3]
    return prod(id_ for id_, _ in least)

if __name__ == "__main__":
    text = (Path(__file__).parent / "input.txt").read_text()
    print("Part 1:", solve(text))
    print("Part 2:", solve2(text))
```
