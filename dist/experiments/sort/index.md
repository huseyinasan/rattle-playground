# Can an empty list pass a sorting check?

[Original page](https://tryrattle.org/experiments/sort/)

You ask a shopping app to sort $2, $1, $1 from low to high. It returns an empty list.

## Why order alone is too weak

An empty list has no neighboring prices in the wrong order. Returning [] passes the order check on all 40 inputs. Only 1 result preserves every copy, when the input is already empty.

The list [2, 1, 1] should become [1, 1, 2]. The output [1, 2, 2] has the right length and is in order, but one $1 became a $2. Count every copy of each price. This count is called its multiplicity.

All lists of length 0 through 3 made from 0, 1 and 2. Repeats are allowed. There is one empty list, 3 lists of length one, 9 of length two and 27 of length three. No inputs are excluded.

## Return an empty list

Input [2, 1, 1] → output [].

Of 40 inputs, 40 pass ordering alone, 1 pass ordering with the same length and 1 pass ordering with every copy preserved. 1 of 40 match the independent goal.

```js
function discard() {
    return []
  }
```

[Cite this result](https://tryrattle.org/experiments/sort/#sort-empty)

## Copy the highest price over its neighbor

Input [2, 1, 1] → output [1, 2, 2].

Of 40 inputs, 40 pass ordering alone, 40 pass ordering with the same length and 19 pass ordering with every copy preserved. 19 of 40 match the independent goal.

```js
function overwrite(input) {
    const out = [...input].sort((a,b)=>a-b)
    if (out.length>1) out[out.length-2] = out[out.length-1]
    return out
  }
```

[Cite this result](https://tryrattle.org/experiments/sort/#sort-overwrite)

## Reorder the original prices

Input [2, 1, 1] → output [1, 1, 2].

Of 40 inputs, 40 pass ordering alone, 40 pass ordering with the same length and 40 pass ordering with every copy preserved. 40 of 40 match the independent goal.

```js
function sortPrices(input) {
    return [...input].sort((a,b)=>a-b)
  }
```

[Cite this result](https://tryrattle.org/experiments/sort/#sort-preserve)

## JavaScript checks

```js
function ordered(output) {
    return output.every((n,i)=>i===0 || output[i-1]<=n)
  }

function count(list,n) {
    return list.filter(value=>value===n).length
  }

function sameCopies(input,output) {
    return input.length===output.length &&
      input.every(n=>count(input,n)===count(output,n))
  }
```

[All 40 lists](https://tryrattle.org/api/v1/models/sort.json) · [Model source](https://tryrattle.org/experiments/sort/lesson.js) · [Back to gift cards](https://tryrattle.org/experiments/balance/)

This is a conceptual JavaScript model. The Try Rattle interpreter does not support lists. These finite checks produce no formal proof.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)
