---
title: 'Day 4'
description: 'These barcodes were really annoying'
pubDate: 'Dec 4, 2026'
heroImage: '../../../assets/aoc-2026.jpg'
category: "Advent of Code 2026"
draft: false
---

Once you see that the answer is just "the smallest period that doesn't contradict itself", both parts come down to the same function.

![Day 4 solve times: Part 1 in 00:04:52, Part 2 in 00:07:20](../../../assets/aoc-2026-day-04-time.png)

## Part 1

The shipping container barcodes are damaged. Each barcode is a string of colours (`r`, `o`, `y`, `g`, `b`, `v`), and any colour that can't be read is a `?`. We need to reprint them on a printer that charges per instruction. You give it a list of colours and it repeats that list until the barcode is long enough, cutting off whatever is left over.

So `rgbrgbrgbr` only needs `rgb` (3 instructions). A `?` can be anything we want, so `?rv` only needs `vr`, which prints `vrv`. We have to find the fewest instructions for each barcode and add them up.

### Approach

If the printer repeats `k` instructions, position `i` of the barcode is always printed by instruction `i % k`. That means every position with the same remainder must be the same colour.

So for a length `k` to work, each group of positions `i, i + k, i + 2k, ...` can contain at most one distinct known colour. The `?`s don't matter, since they can match anything.

Take `o??v???y` with `k = 5`:

```
positions  0 1 2 3 4 5 6 7
barcode    o ? ? v ? ? ? y
i % 5      0 1 2 3 4 0 1 2
```

The groups are `{o, ?}`, `{?, ?}`, `{?, y}`, `{v}` and `{?}`. No group has two different colours, so 5 works. Every smaller `k` has a clash somewhere, so 5 is the answer.

Then I just try `k = 1, 2, 3, ...` and return the first one that works:

```python
for k in range(1, len(barcode) + 1):
    slots = [None] * k
    for i, c in enumerate(barcode):
        if c == "?":
            continue
        j = i % k
        if slots[j] is None:
            slots[j] = c
        elif slots[j] != c:
            break
    else:
        return k
```

`slots[j]` remembers the colour that instruction `j` has to be. The first time we see a known colour for that slot we save it, and if a later position disagrees, this `k` is impossible, so we `break` and try the next one.

> A fully illegible barcode like `???` never clashes, so `k = 1` works right away. That matches the question saying it only needs one instruction.

### Alternate Approach

My first thought when I looked at the problem was a little something like this

> if the printer repeats `k` instructions, every position `i` is printed by instruction `i % k`. So all positions with the same remainder mod `k` must be one colour. A length `k` works if no group has two different known colours in it, and the answer is the smallest `k` that works. With `o??v???y` and `k=5`, for example, the groups are {o, ?}, {?, ?}, {?, y}, {v} and {?}, and none of them will end up conflicting our rules.

I did end up using this for my part 1 solution to get my answer and then had to switch it around for the published solution. Both helpers do work similarly because they're built on the same ideas except for part 2 we have extra rules that are invoked.

The code for the part 1 support code looked like this:

```python
def min_instructions(barcode: str) -> int:
    # try each instruction length k, starting from 1 
    # Length k works if every position with the same 
    # remainder mod k (i, i+k, i+2k, ...) has at most
    # one distinct known colour and '?' can be any colour.
    for k in range(1, len(barcode) + 1):
        if all(len({c for c in barcode[i::k] if c != "?"}) <= 1 for i in range(k)):
            return k
    return len(barcode)
```

This is slightly shorter since we don't have to deal with slots but part 2's helper functions works just fine here so choosing not to switch it around would just be a waste of time.

## Part 2

So it turns out the document wasn't a list of barcodes at all, it was **one** barcode with random newlines in it. We have to remove all the newlines and find the fewest instructions for the giant barcode.

### Approach

This is the exact same problem, just on one long string, so the function from part 1 works without any changes:

```python
def solve_part2(text: str) -> int:
    return min_instructions("".join(text.split()))
```

`text.split()` with no arguments splits on any whitespace, so joining the pieces back together removes every newline (and any stray spaces).

In the worst case, trying every `k` and checking every character is *O(n²)*, which could get slow on a really long barcode. What keeps it fast is the early `break`: for most wrong values of `k`, two known colours clash within the first few characters, so we drop that `k` almost immediately. Only the values close to the real answer need anything like a full scan of the string.

> My first version of part 1 built a full set of colours for every group before checking it. That's fine for short barcodes, but it always scans the whole string for every `k`, even after a clash.

## Solution

[GitHub](https://github.com/kashsuks/advent-of-code-2026/blob/master/day4/main.py)
