---
title: 'Day 3'
description: 'Counting squares of trees to tell a natural forest from a planted one'
pubDate: 'Dec 3, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

Remembering how to do list comprehension well enough and proper input parsing really saved on todays time. If it wasn't for list parsing I wouldve spent an extra 20 seconds writing it out fully. Also understanding that some times Part 1 and Part 2 can barely be related as problems and require different approaches. If the problem *seems* different, then it most likely is so ignore your first solution and solve it once again with a fresh mind.

![Day 3 solve times: Part 1 in 00:04:10, Part 2 in 00:06:05](../../../assets/aoc-2026-day-03-time.png)

## Part 1

The Elves want to know if a forest is natural or planted. Planted forests tend to have trees in neat patterns, so we're given a map of trees (`#`) and ground (`.`) and have to count every time four trees sit exactly on the corners of a grid-aligned square.

### Approach

First I put every tree's position into a set, so checking whether a spot has a tree is instant.

Every square has exactly one top-left corner, so I treat each tree as a possible top-left corner and try every side length `d`. If there are trees at the other three corners, that's a square

```python
if (r, c + d) in trees and (r + d, c) in trees and (r + d, c + d) in trees:
    count += 1
```

Because each square is only checked from its top-left corner, nothing gets counted twice. For example, a fully planted 5x5 map has 16 squares of side 1, 9 of side 2, 4 of side 3 and 1 of side 4, for 30 total.

## Part 2

Turns out the trees don't have to be lined up with the grid, so the squares can be **rotated**. A diamond shape like this one counts now:

```
..#..
.....
#...#
.....
..#..
```

### Approach

Instead of picking a corner and a side length, I pick two trees `p` and `q` and treat the line between them as one side of the square. Call that side `(a, b)`.

Turning `(a, b)` 90 degrees gives `(-b, a)`. Adding that to both `p` and `q` gives the other two corners. If both have trees, we've found a square.

The tricky part is not counting the same square more than once. Every square has four sides, and each one points in a different direction that is 90 degrees apart. Exactly one of those four directions has `a > 0` and `b >= 0`, so I only count that one:

```python
if a > 0 and b >= 0:
    if (px - b, py + a) in trees and (qx - b, qy + a) in trees:
        count += 1
```

> This was probably the hardest part of the problem for me. My first thought didn't have the filter, so every square got counted once for each of its four sides and my answer on the examples came out 4 times too big. Dividing by 4 at the end would've worked too, but I'd rather not count them extra in the first place.

> A nice bonus is that grid-aligned squares are just the case where `b = 0`, so part 2 counts everything from part 1 too.

Checking every pair of trees makes this *O(n²)* in the number of trees, which is fast enough for this map.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day3/main.py)
