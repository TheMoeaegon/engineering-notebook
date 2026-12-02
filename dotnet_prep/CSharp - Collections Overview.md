---
title: C# - Collections Overview (Array, List, Dictionary, HashSet, Immutable, Queue, Stack)
tags: [csharp, collections, array, list, dictionary, hashset, ienumerable, generics, interview]
aliases: [C# collections, Array vs List, List of T, Dictionary, HashSet, ImmutableArray, Queue, Stack, IEnumerable]
created: 2026-12-01
status: reviewed
---

# C# - Collections Overview

> [!abstract] One-line summary
> A **collection** holds multiple items. Pick by **how you use the data**: fixed set → **array / `ImmutableArray<T>`**, growing ordered list → **`List<T>`**, lookup by key → **`Dictionary<TKey, TValue>`**, unique values → **`HashSet<T>`**, FIFO → **`Queue<T>`**, LIFO → **`Stack<T>`**. Almost all of them are iterable through **`IEnumerable<T>`**, which is what LINQ builds on.

Related: [[CSharp - LINQ]] | [[CSharp - LINQ Core Operations (Select, Where, OrderBy)]] | [[CSharp - Delegates and Lambda Expressions]]

> [!info] How to read this note
> The core explanations and code from your collection notes are kept in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Quick Map

| Collection | Generic? | Size | Duplicates | Main strength | Typical use |
|---|:-:|---|---|---|---|
| Array (`T[]`) | Yes (typed) | **Fixed** | Yes | Fast index access | Fixed set of items |
| `ArrayList` | **No** | Grows | Yes | (legacy) | Old code only |
| `Hashtable` | **No** | Grows | Unique keys | (legacy) | Old code only |
| `List<T>` | Yes | **Grows** | Yes | Resizable + index access | General ordered list |
| `Dictionary<TKey, TValue>` | Yes | Grows | Unique keys | Fast lookup by **key** | Id → object, caches |
| `HashSet<T>` | Yes | Grows | **No** | Fast "contains" + uniqueness | Unique values, set math |
| `ImmutableArray<T>` | Yes | Fixed, **never changes** | Yes | Safe, no accidental changes | Data that shouldn't change |
| `Queue<T>` | Yes | Grows | Yes | **FIFO** | Jobs, messages in order |
| `Stack<T>` | Yes | Grows | Yes | **LIFO** | Undo, backtracking |

---

## 1. Array

Arrays are one of the most basic data structures in C#. They provide a way to store a **fixed-size collection** of elements of the **same type**. A quick refresher on how to declare, initialize, and access arrays:

### Example

```csharp
// Declaring an array of integers with 5 elements
int[] numbers = new int[5];
numbers[0] = 1;
numbers[1] = 2;
numbers[2] = 3;
numbers[3] = 4;

var theDefaultValue = numbers[4]; //0
var notPossible = numbers[5]; //throws an IndexOutOfRangeException

// Initializing an array with values
int[] numbers = { 1, 2, 3, 4, 5 };
```

> [!warning] Correction
> `int[] numbers` is declared twice in the same scope above, so this exact snippet won't compile. Treat them as two alternatives: **create empty with a size** (`new int[5]`, unset slots get the default value, `0` for `int`) **or** **create with values** (`{ 1, 2, 3, 4, 5 }`).

> [!note] Add-on: array facts
> - Index starts at **0**. Use `.Length` (not `.Count`) for the size.
> - Unset slots hold the **default value** (`0`, `false`, `null`).
> - Access by index is very fast (direct position).
> - Arrays are **reference types** (live on the heap), even `int[]`.

### 1.1 Limitations of Array

Arrays, while useful, have several limitations that make them less than desirable over other collection types.

- **Mutable**: Once declared, the size of an array cannot change.
- **No Resizing**: Arrays do not dynamically resize themselves. You must create a new array if you need more space.
- **No Adding/Removing Elements**: You cannot add or remove elements from an array directly. You must copy the array to a new one if you need to adjust the size.

> [!warning] Correction on the first bullet
> The point of that bullet is that an array has a **fixed size**. The array's **elements can be changed** (`numbers[0] = 99` is fine), so arrays are not immutable. Only the length is locked.

---

## 2. Old Collection Types

Before the introduction of **generics** in .NET, developers used older collection types that lacked type safety and flexibility. Some of these types are still in use in legacy code but generally avoided in favor of newer generic collections.

### 2.1 Descriptions

- `ArrayList`: A non-generic collection that can hold **any type of object**. However, this flexibility comes at the cost of **type safety and performance**, as you need to cast elements when retrieving them.

```csharp
ArrayList arrayList = new ArrayList();
arrayList.Add(1);
arrayList.Add("two"); // No type safety
```

- `Hashtable`: A non-generic collection that maps keys to values. It uses a hash code for fast lookups.

```csharp
Hashtable hashtable = new Hashtable();
hashtable["one"] = 1;
hashtable[2] = "two";
```

> [!note] Generics
> The introduction of generics allows a programmer to define a collection that can be **reused with different types**, while each particular collection instance is restricted to the type we chose.

> [!info] Add-on: why the old ones are avoided
> | Problem | Why it hurts |
> |---|---|
> | **No type safety** | `ArrayList` can mix `1` and `"two"`; errors show up at **runtime**, not compile time |
> | **Casting** | You must cast items back out: `int x = (int)arrayList[0];` (wrong cast = `InvalidCastException`) |
> | **Boxing** | Value types like `int` get wrapped as `object` (boxing/unboxing), which costs memory and speed |
>
> Generic versions fix all three: `List<int>` can only hold ints, needs no casts, and doesn't box.
> Replacements: `ArrayList` → `List<T>`, `Hashtable` → `Dictionary<TKey, TValue>`.

---

## 3. `IEnumerable<T>`

The `IEnumerable<T>` interface is one of the most commonly used generic types in .NET. It provides a way to **iterate over a collection** of items of type `T`. All interfaces and classes that are generic collections implement `IEnumerable<T>`.

### 3.1 More on `IEnumerable<T>`

You can say **`IEnumerable<T>` is a generic interface**.

- **Generic** means it has a type parameter, `T`, such as `IEnumerable<string>`.
- **Interface** means it describes a **capability**: in this case, letting you iterate over a sequence of `T` values.
- It doesn't necessarily store those values itself.

For example, `List<string>` implements `IEnumerable<string>`, so you can iterate through the list using `foreach`.

### Example

```csharp
public class Example
{
    public void PrintItems(IEnumerable<string> items)
    {
        //Remember foreach?
        foreach (var item in items)
        {
            Console.WriteLine(item);
        }
    }
}
```

You will almost never implement `IEnumerable<T>` directly, but it's important to understand that all generic collections implement it and the implications of its existence. `IEnumerable<T>` is often called a **"sequence"**.

> [!info] Remember: why this matters
> - A method taking `IEnumerable<string>` accepts a **`List<string>`, an array, a `HashSet<string>`, a LINQ query result**, anything iterable. That makes code flexible.
> - It only supports **forward, read-only iteration**. No `Count` property, no indexer, no `Add`. (LINQ gives you `Count()` and `ElementAt()`.)
> - **All LINQ operators** are extension methods on `IEnumerable<T>`. See [[CSharp - LINQ]].
> - It may be backed by a real collection **or** by a lazy computation that produces items on demand.

> [!warning] Add-on: the catch with `IEnumerable<T>`
> If the sequence is a lazy query (not a stored collection), **each `foreach` can re-run it**. If you need to loop more than once, or need `Count`/indexing, materialize it once with `ToList()` / `ToArray()`.

---

## 4. Lazy Evaluation and `yield`

### 4.1 Lazy evaluation

Lazy evaluation is an important concept in .NET collections, especially when working with `IEnumerable<T>`. It means that for certain types of operations, values or sequences of values are **not generated or fetched until they are actually needed**, which can significantly improve performance and reduce memory usage, especially when working with large data sets or expensive computations.

We cover this more in LINQ: see [[CSharp - LINQ]], section 3 (deferred execution).

### 4.2 `yield` keyword

The `yield` keyword is used to **return an element one at a time** from a method. It is commonly used in LINQ queries to return a sequence of elements.

```csharp
public IEnumerable<int> GetNumbers()
{
    yield return 1;
    yield return 2;
}
```

This is a fairly complex topic, but for now it's important to understand that `yield` is a way to return a sequence of values from a method that returns `IEnumerable<T>`. `yield` methods are also **lazily evaluated**.

> [!note] Add-on: how to picture `yield`
> The method **pauses** after each `yield return`, hands one item to the caller, and **resumes from that spot** when the next item is requested. Nothing in the method body runs until someone iterates the result (`foreach`, `ToList()`...). `yield break;` ends the sequence early.

---

## 5. `List<T>`: the .NET Developer's Favorite Collection Type

`List<T>` is a generic collection in .NET that addresses many of the limitations of arrays. It is **flexible, resizable**, and provides various methods for adding, removing, and modifying elements.

```csharp
List<int> numbers = new List<int> { 1, 2, 3, 4, 5 };
```

You can even declare it with collection initializer syntax in newer versions of C#:

```csharp
List<int> numbers = [1, 2, 3, 4, 5];
```

> [!note] Add-on
> The `[1, 2, 3]` form is a **collection expression** (C# 12+). It also works for arrays, `Span<T>`, `ImmutableArray<T>` and more, with the target type deciding what gets created.
> Internally a `List<T>` wraps an array and **grows it automatically** (roughly doubling capacity), which is why `Add` is fast on average.

### 5.1 Common Methods for `List<T>`

- `Add` / `AddRange`
    - `Add`: Adds a single element to the list. `numbers.Add(6);`
    - `AddRange`: Adds multiple elements to the list at once. `numbers.AddRange(new int[] { 7, 8, 9 });`
- `Remove` / `RemoveAt`
    - `Remove`: Removes the first occurrence of a specific element. `numbers.Remove(4);`
    - `RemoveAt`: Removes an element at the specified index. `numbers.RemoveAt(2);`
- `Insert`: Adds an element at the specified index. `numbers.Insert(1, 10);`
- `IndexOf`: Returns the index of the first occurrence of an element. `int index = numbers.IndexOf(5);`
- `Count`: Returns the number of elements in the list. `int count = numbers.Count;`
- `Sort`: Sorts the elements in the list in ascending order. `numbers.Sort();`
- `Reverse`: Reverses the order of elements in the list. `numbers.Reverse();`

> [!tip] Add-on: details worth knowing
> - **`Count` vs `Length`:** `List<T>` uses `.Count` (property), arrays use `.Length`. LINQ's `Count()` is a method; prefer the property when available.
> - **`Remove` returns `bool`** (was it found?). `RemoveAt` throws if the index is invalid.
> - **`Sort()` and `Reverse()` change the list in place.** LINQ's `OrderBy`/`Reverse` on a sequence **return a new ordered sequence** and leave the source alone.
> - **`Insert` / `RemoveAt` in the middle are slower** (items after it must shift).
> - **Don't modify a collection inside a `foreach` over it.** It throws `InvalidOperationException`.

### 5.2 Things to Avoid about `List<T>`

- **`ForEach` method:** The `ForEach` method should generally be avoided in favor of more readable and maintainable alternatives such as `foreach` loops or LINQ expressions.

```csharp
// Avoid using List<T>.ForEach like this
numbers.ForEach(number => Console.WriteLine(number)); //🤢

// Instead, use a standard foreach loop
foreach (var number in numbers) //😎
{
    Console.WriteLine(number);
}
```

> [!note] Add-on: why `ForEach` is disliked
> It exists **only on `List<T>`** (not on `IEnumerable<T>` or arrays), you can't use `break` / `continue` / `return` to control the loop, and the lambda adds noise. A plain `foreach` works on everything.

### 5.3 Overusing `List<T>`

> [!quote] 🌶️🌶️🌶️ Author's opinion
> While `List<T>` is a powerful and versatile collection type, in the author's experience .NET devs **overuse it to the point of absurdity**. Most of the time, the author uses **immutable arrays** in normal code, and uses **`IEnumerable<T>`** for methods that take in collections as parameters or return collections.

> [!tip] Add-on: the reasoning
> - **Parameters:** accept the **most general** type you need (`IEnumerable<T>`) so callers can pass anything.
> - **Return types:** return what is **useful** to the caller. Many teams return `IEnumerable<T>` / `IReadOnlyList<T>` to avoid exposing a mutable list that others could change.
> - Use `List<T>` when you **actually need to add/remove** items. Otherwise, a fixed or immutable collection communicates intent better.

---

## 6. Other Amazing Generic Collection Types

- `Array<T>`
- `Dictionary<TKey, TValue>`
- `HashSet<T>`
- `ImmutableArray<T>`
- `Queue<T>`
- `Stack<T>`

> [!warning] Correction: there is no `Array<T>` type
> In C#, an array of `T` is written **`T[]`** (e.g. `int[]`), and the base class is the non-generic `System.Array`. Arrays are typed, and they implement `IEnumerable<T>` and `IList<T>`, so they behave like a generic collection, but you never write `Array<T>`.

### 6.1 Yes, plain ol' Arrays are a generic collection type too!

```csharp
int[] numbers = { 1, 2, 3, 4, 5 };
```

If you want to make an array dynamically resizable, you can use `List<T>` instead:

```csharp
int[] numbers = { 1, 2, 3, 4, 5 };
List<int> numbersAsList = numbers.ToList();
```

> [!note] Add-on
> `ToList()` creates a **new list with a copy** of the items. It doesn't resize the original array. (`ToList()` comes from LINQ; the `List<int>(numbers)` constructor does the same thing.)

### 6.2 `Dictionary<TKey, TValue>`

A `Dictionary<TKey, TValue>` is a collection that **maps keys to values**, with the keys and values having a specific type. It uses a **hash code for fast lookups**.

Setting values:

```csharp
Dictionary<string, int> dictionary = new Dictionary<string, int>();

//set the values
dictionary["one"] = 1;
dictionary[2] = "two";  //this doesn't compile!
```

Getting values:

```csharp
Dictionary<string, int> dictionary = new Dictionary<string, int>();

//set the values
dictionary["one"] = 1;
dictionary["two"] = 2;

//get the values
int thisValue = dictionary["one"];
int thatValue = dictionary["two"];

int doesNotExistValue = dictionary["three"]; //KeyNotFoundException
```

It has a fair number of useful methods:

- `Add` - add a key-value pair to the dictionary. Example: `dictionary.Add("three", 3);` Will throw an exception if the key already exists in the dictionary.
- `Remove` - remove a key-value pair from the dictionary. Example: `dictionary.Remove("one");`
- `ContainsKey` - check if the dictionary contains a key. Example: `dictionary.ContainsKey("two");`
- `ContainsValue` - check if the dictionary contains a value. Example: `dictionary.ContainsValue(3);`
- `TryGetValue` - get the value for a key. Example: `dictionary.TryGetValue("three", out int value);` Will return true if the key exists in the dictionary, and false otherwise.
- `Clear` - remove all key-value pairs from the dictionary. Example: `dictionary.Clear();`
- `Count` - get the number of key-value pairs in the dictionary. Example: `int count = dictionary.Count;`
- `Keys` - get a collection of the keys in the dictionary. Example: `IEnumerable<string> keys = dictionary.Keys;`
- `Values` - get a collection of the values in the dictionary. Example: `IEnumerable<int> values = dictionary.Values;`

> [!tip] Add-on: the safe lookup pattern and other essentials
> ```csharp
> if (dictionary.TryGetValue("three", out int value))
> {
>     Console.WriteLine(value);          // found: use it
> }
> else
> {
>     Console.WriteLine("not found");    // no exception, no double lookup
> }
>
> dictionary["one"] = 100;               // indexer SET: overwrites if the key exists, adds if not
> dictionary.TryAdd("one", 5);           // adds only if missing, returns false if it exists
> int safe = dictionary.GetValueOrDefault("three", -1);   // default instead of exception
>
> foreach (var pair in dictionary)       // each item is a KeyValuePair
>     Console.WriteLine($"{pair.Key} = {pair.Value}");
> ```
> - **Keys are unique.** `Add` with an existing key throws `ArgumentException`; the indexer set just overwrites.
> - **A `null` key is not allowed.**
> - **Key type needs good equality.** It uses the key's `GetHashCode` and `Equals` (strings, ints, records work well; custom classes need overrides).
> - **Order isn't something to rely on.** Don't assume items come back in insertion order.
> - `ContainsKey` is fast (hash). `ContainsValue` has to scan every value.

### 6.3 `HashSet<T>`

A `HashSet<T>` is a collection that stores a **set of values**. It uses a hash code for fast lookups. This also means that it **does not allow duplicate values**.

```csharp
HashSet<int> hashSet = new HashSet<int>();
hashSet.Add(1);
hashSet.Add(2);
hashSet.Add(2); // This will not be added because it is a duplicate
```

> [!tip] Add-on: what else it's good at
> ```csharp
> bool added = hashSet.Add(2);          // false: already there (no exception)
> bool has   = hashSet.Contains(1);     // very fast membership test
>
> var unique = new HashSet<int>(list);  // quick way to remove duplicates from a list
>
> hashSet.UnionWith(other);             // set math: union
> hashSet.IntersectWith(other);         // intersection
> hashSet.ExceptWith(other);            // difference
> ```
> No index access (`hashSet[0]` doesn't exist) and no guaranteed order. For a `Contains` check on a large list, a `HashSet<T>` is far faster than `List<T>.Contains` (which scans).

### 6.4 `ImmutableArray<T>`

An `ImmutableArray<T>` is a collection that stores a **fixed-size array of values**. It is **immutable**, meaning that once it is created, its size and contents cannot be changed.

```csharp
ImmutableArray<int> immutableArray = ImmutableArray.Create(1, 2, 3, 4, 5);
```

Adding to the array returns a **new** `ImmutableArray<T>` with the added value.

```csharp
ImmutableArray<int> newImmutableArray = immutableArray.Add(6);
```

> [!note] Add-on
> - Needs `using System.Collections.Immutable;`.
> - `immutableArray` is **unchanged** after `.Add(6)`. You get a **new** array back, so you must use the returned value.
> - Safe to share across threads and methods, since nobody can modify it. The trade-off: each "change" copies the data, so it isn't for heavy add/remove loops (use `List<T>` or a builder there).
> - Not the same as `readonly` (which only stops re-assigning the variable) or `IReadOnlyList<T>` (a read-only **view** that someone else may still change underneath).

### 6.5 Honorable Mentions: `Queue<T>` and `Stack<T>`

A `Queue<T>` is a **first-in, first-out (FIFO)** collection of values.

```csharp
Queue<int> queue = new Queue<int>();
queue.Enqueue(1);
queue.Enqueue(2);
queue.Enqueue(3);

int first = queue.Dequeue(); // 1
int second = queue.Dequeue(); // 2
```

A `Stack<T>` is a **last-in, first-out (LIFO)** collection of values.

```csharp
Stack<int> stack = new Stack<int>();
stack.Push(1);
stack.Push(2);
stack.Push(3);

int top = stack.Pop(); // 3
int second = stack.Pop(); // 2
int first = stack.Pop(); // 1
```

> [!quote] 🌶️🌶️🌶️ Author's opinion
> They're worth mentioning, but `Stack<T>` and `Queue<T>` are **rarely used in practice**.

> [!tip] Add-on
> - `Peek()` looks at the next item **without removing** it. `Dequeue()`/`Pop()` on an empty collection **throws**; use `TryDequeue` / `TryPop` to avoid that.
> - Picture it: **Queue** = line at a shop (first in, first served). **Stack** = pile of plates (last placed, first taken).
> - Typical uses: queue for job/message processing in order; stack for undo history, expression parsing, backtracking.

---

## 7. When to Use Which Collection Type

- Use `ImmutableArray<T>` when you need a collection that **won't change**. (The author's favorite collection type!)
- Use `List<T>` when you need a **resizable collection** that allows **fast access to elements by index**.
- Use `Dictionary<TKey, TValue>` when you need a collection that **maps keys to values** and allows **fast lookups by key**.
- Use `HashSet<T>` when you need a collection that **stores a set of values** and allows **fast lookups by value**.
- Use `Queue<T>` when you need a **first-in, first-out (FIFO)** collection of values.
- Use `Stack<T>` when you need a **last-in, first-out (LIFO)** collection of values.

### 7.1 Add-on: decision guide

| If you need... | Use |
|---|---|
| A fixed set that never changes | `ImmutableArray<T>` or an array |
| An ordered list you add to / remove from | `List<T>` |
| Look up an item by an id/key | `Dictionary<TKey, TValue>` |
| Unique values / fast "is it in there?" | `HashSet<T>` |
| Process items in arrival order | `Queue<T>` |
| Undo / most recent first | `Stack<T>` |
| Just iterate (parameter or return) | `IEnumerable<T>` |

### 7.2 Add-on: speed at a glance (average case)

| Collection | Get by index/key | Search ("contains") | Add | Remove |
|---|---|---|---|---|
| Array | O(1) | O(n) | not possible | not possible |
| `List<T>` | O(1) | O(n) | O(1) at end (amortized) | O(n) |
| `Dictionary<TKey, TValue>` | O(1) by key | O(1) by key | O(1) | O(1) |
| `HashSet<T>` | n/a | O(1) | O(1) | O(1) |
| `Queue<T>` | n/a | O(n) | O(1) | O(1) (dequeue) |
| `Stack<T>` | n/a | O(n) | O(1) | O(1) (pop) |
| `ImmutableArray<T>` | O(1) | O(n) | O(n) (copies) | O(n) (copies) |

> [!tip] Reading the table
> **O(1)** = constant time (doesn't slow down as data grows). **O(n)** = time grows with the number of items. Interview takeaway: turning repeated `list.Contains(x)` checks into a `HashSet<T>` or `Dictionary` lookup is a classic performance fix.

---

## 8. Add-on: How the Collection Interfaces Fit Together

```mermaid
flowchart TD
    A["IEnumerable of T<br/>iterate only"] --> B["ICollection of T<br/>Count, Add, Remove"]
    B --> C["IList of T<br/>index access"]
    B --> D["ISet of T<br/>unique values"]
    A --> E["IReadOnlyCollection of T<br/>Count, read-only"]
    E --> F["IReadOnlyList of T<br/>index, read-only"]
```

| Type | Implements (main ones) |
|---|---|
| `T[]` (array) | `IList<T>`, `IReadOnlyList<T>` |
| `List<T>` | `IList<T>`, `IReadOnlyList<T>` |
| `HashSet<T>` | `ISet<T>`, `IReadOnlyCollection<T>` |
| `Dictionary<TKey, TValue>` | `IDictionary<TKey, TValue>`, `IReadOnlyDictionary<TKey, TValue>` |
| `Queue<T>` / `Stack<T>` | `IEnumerable<T>`, `IReadOnlyCollection<T>` |

> [!info] Remember
> The higher up the interface, the **fewer abilities** it promises, and the **more types** can be passed to it. `IEnumerable<T>` accepts everything above; `IList<T>` only things with index access.

### Other collections worth knowing by name
| Collection | When |
|---|---|
| `SortedDictionary<TKey, TValue>` / `SortedSet<T>` | Keep items sorted by key automatically |
| `LinkedList<T>` | Frequent insert/remove in the middle with a known node (rare) |
| `ConcurrentDictionary<TKey, TValue>` | Many threads reading/writing at once |
| `ReadOnlyCollection<T>` / `IReadOnlyList<T>` | Expose a list without letting callers change it |

---

## 9. Pitfalls

> [!warning] Watch out
> - **Array size is fixed.** Need to grow? Use `List<T>`.
> - **Out-of-range index:** arrays throw `IndexOutOfRangeException`; `List<T>` throws `ArgumentOutOfRangeException`.
> - **Dictionary missing key:** `dict["x"]` throws `KeyNotFoundException`. Use `TryGetValue`.
> - **Dictionary `Add` duplicate key** throws. Use the indexer or `TryAdd`.
> - **`ArrayList` / `Hashtable`:** avoid in new code (no type safety, boxing).
> - **Changing a collection while looping over it** throws `InvalidOperationException`.
> - **Repeated `list.Contains`** on large lists is slow (O(n) each time). Use `HashSet<T>`.
> - **`IEnumerable<T>` multiple enumeration:** a lazy query re-runs each loop. Materialize once.
> - **Exposing a `List<T>`** lets callers modify your internal data. Return `IEnumerable<T>`, `IReadOnlyList<T>`, or an immutable collection.
> - **`ImmutableArray.Add` returns a new array.** Ignoring the return value does nothing.
> - **Mutable keys in a `Dictionary`/`HashSet`:** changing a key's data after insertion breaks lookups.

---

## 10. Interview Section

### 10.1 Main question: "Explain the main collection types in C# and how you choose between them."

> [!quote] Say this (45-60 sec answer)
> "Collections hold multiple items, and I choose based on how the data is used. An **array** is a fixed-size, same-type collection with fast index access. **`List<T>`** is the resizable, general-purpose ordered collection. **`Dictionary<TKey, TValue>`** maps keys to values with fast hash-based lookup. **`HashSet<T>`** stores unique values with fast membership checks. **`Queue<T>`** is first-in-first-out and **`Stack<T>`** is last-in-first-out. When data shouldn't change I use an **`ImmutableArray<T>`**.
>
> The older non-generic ones, `ArrayList` and `Hashtable`, store `object`, so there's no type safety and value types get boxed, which is why generic collections replaced them.
>
> Almost all of these implement **`IEnumerable<T>`**, the interface for iterating a sequence, which is what LINQ is built on. For method parameters I prefer `IEnumerable<T>` so callers can pass any collection, and I only use `List<T>` when I really need to add or remove items."

### 10.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- Array vs `List<T>`?
> An array has a fixed size and fast index access. A `List<T>` resizes automatically and has `Add`, `Remove`, `Insert` and so on, with fast index access too. Use arrays for fixed data and `List<T>` when the size changes.

> [!question]- Why were `ArrayList` and `Hashtable` replaced?
> They store `object`, so there's no compile-time type safety, items need casting, and value types are boxed. Generics (`List<T>`, `Dictionary<TKey, TValue>`) solve all three.

> [!question]- What are generics, in one sentence?
> A way to write a type once with a type parameter (`T`) so it can be reused with different types while each instance stays strongly typed.

> [!question]- What is `IEnumerable<T>`?
> A generic interface that describes the ability to iterate over a sequence of `T`. It doesn't necessarily store the items. All generic collections implement it and LINQ extends it.

> [!question]- `IEnumerable<T>` vs `List<T>` as a parameter type?
> `IEnumerable<T>` is more flexible (accepts arrays, lists, sets, queries) and signals you only read. Use `List<T>` only if you need list-specific operations like adding or indexing.

> [!question]- What is lazy evaluation?
> Values are produced only when needed (when iterated), not up front. It saves memory and work, and it's what `yield` methods and many LINQ operators do.

> [!question]- What does `yield return` do?
> It returns items one at a time from a method returning `IEnumerable<T>`. The method pauses after each item and resumes on the next request, so it's lazily evaluated.

> [!question]- How does a `Dictionary` achieve fast lookup?
> It uses the key's hash code to jump to a bucket, so lookup, add and remove are O(1) on average. That's why keys need proper `GetHashCode`/`Equals`.

> [!question]- `dict[key]` vs `TryGetValue`?
> The indexer throws `KeyNotFoundException` when the key is missing. `TryGetValue` returns `false` instead and gives you the value through an `out` parameter, in a single lookup.

> [!question]- `Add` vs indexer set on a `Dictionary`?
> `Add` throws if the key already exists. `dict[key] = value` overwrites an existing key or adds a new one.

> [!question]- When would you use `HashSet<T>` over `List<T>`?
> When you need unique values or lots of "does it contain X?" checks. `HashSet<T>.Contains` is O(1) average; `List<T>.Contains` is O(n).

> [!question]- What does immutable mean for `ImmutableArray<T>`?
> Its size and contents can't change after creation. Operations like `Add` return a **new** array and leave the original untouched. Great for safety and thread-sharing.

> [!question]- Queue vs Stack?
> Queue is FIFO (`Enqueue`/`Dequeue`), like a line. Stack is LIFO (`Push`/`Pop`), like a pile of plates.

> [!question]- Why avoid `List<T>.ForEach`?
> It only exists on `List<T>`, you can't `break` or `continue`, and a plain `foreach` or LINQ is clearer and works on any sequence.

### 10.3 Self-test (cover the answers)

- [ ] Name three limitations of arrays and the collection that fixes them.
- [ ] Three problems with `ArrayList`, and what replaces it.
- [ ] What does "`IEnumerable<T>` is a generic interface" mean?
- [ ] Why can one method taking `IEnumerable<string>` accept a list, an array, and a `HashSet<string>`?
- [ ] What makes `yield` methods lazy?
- [ ] Write the safe way to read a value from a `Dictionary`.
- [ ] Choose a collection: unique emails, undo history, job processing in order, id-to-customer lookup, a fixed config list.
- [ ] Why is `HashSet<T>.Contains` faster than `List<T>.Contains`?
- [ ] What does `immutableArray.Add(6)` return, and what happens to the original?

---

## 11. Quick Summary

```
ARRAY           fixed size, same type, index access, .Length | elements changeable, size not
OLD (avoid)     ArrayList, Hashtable: object-based, no type safety, boxing -> use List<T>, Dictionary
GENERICS        reusable type with a type parameter, each instance strongly typed
IENUMERABLE<T>  "sequence": iterate only | all collections implement it | LINQ builds on it | may be lazy
YIELD           returns items one at a time, lazily, from a method returning IEnumerable<T>

LIST<T>         resizable + index access | Add/AddRange/Remove/RemoveAt/Insert/IndexOf/Count/Sort/Reverse
DICTIONARY      key -> value, hash lookup, unique keys | TryGetValue for safe reads | Add throws on duplicate
HASHSET         unique values, fast Contains | set operations (Union/Intersect/Except)
IMMUTABLEARRAY  never changes | Add returns a NEW array
QUEUE / STACK   FIFO (Enqueue/Dequeue) / LIFO (Push/Pop) | rarely used

PICK            fixed -> ImmutableArray/array | grow -> List | by key -> Dictionary | unique -> HashSet
PARAMETERS      prefer IEnumerable<T> for inputs/outputs; List<T> only when you must add/remove
```

---

## 12. Related Notes
- [[CSharp - LINQ]]
- [[CSharp - LINQ Core Operations (Select, Where, OrderBy)]]
- [[CSharp - LINQ More Operations (Single, Distinct, GroupBy, Join, Aggregates)]]
- [[CSharp - Delegates and Lambda Expressions]]
- [[C# - Generics]]
- [[C# - Iterators and yield]]
