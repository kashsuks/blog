---
title: 'Day 2'
description: 'Steering a farm robot along a repeating rainbow of waypoints'
pubDate: 'Dec 2, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

Really neat problem today! Got to brush up a bit more on my lambda skills and found them to actually be quite useful.

Todays solve time

![Day 2 solve times: Part 1 in 00:02:32, Part 2 in 00:04:15](../../../assets/aoc-2026-day-02-time.png)

## Part 1

A robot moves along an endless line of waypoints that repeat in six colors: `roygbvroygbv...`. It starts on a red one. Its program is a string of color letters, and each letter sends it forward to the next waypoint of that color. Our goal here is to add up how far it travels.

### Approach

The line repeats every six waypoints, so all I need is the color the robot is standing on, stored as its index in `"roygbv"`. The distance to the next waypoint of a target color is:

```python
(target - pos) % 6 or 6
```

The `% 6` counts how many steps forward the target is, wrapping around. If the target is the same color the robot is already on, that gives `0`, but the robot still has to go a full lap to reach the *next* one, so `or 6` turns the `0` into `6`.

> Modulo is what was most obvious for me since we can use that conditional to trigger either the remainder or the 6. You could use an if statement like the following

```python
if (target - pos) % 6 == 0:
    return 0
else:
    return (target - pos) % 6
```

> But this is just one way to cut down time spent writing code.

Then I loop over the program, add up each distance, and update the position.

## Part 2

Now we may reorder the program. At every step the robot should get whichever remaining instruction moves it furthest. For example, `rybryb` becomes `rrbbyy` for a total of 32.

### Approach

Only the number of each color matters, so I count the letters into six different buckets. Then, for each step, I pick the color with letters left that is furthest away (using the same distance formula from part 1), add the distance, use up one of that letter, and move there.

There are only six colors, so each step checks at most six options. This allows us to keep the whole program *O(n)* as our input size might grow.

## Solution

Solution is posted on [GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day2/main.py) since it's a bit lengthy

Overall this was a pretty fun problem!