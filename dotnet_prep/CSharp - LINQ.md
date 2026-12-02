---
title: C# - LINQ (Language Integrated Query)
tags: [csharp, linq, deferred-execution, ienumerable, iqueryable, interview]
aliases: [LINQ, Language Integrated Query, deferred execution, lazy evaluation, query syntax, method syntax]
created: 2026-12-01
status: reviewed
---

# C# - LINQ (Language Integrated Query)

> [!abstract] One-line summary
> LINQ lets you **query and transform data using C# itself** (filter, sort, project, group, join) with one consistent, type-safe syntax, whether the data is in a list, a database, or XML. Most LINQ queries are **lazy**: they describe *what* you want, and run only when you ask for the results.

Related: [[CSharp - Delegates and Lambda Expressions]] | [[CSharp - Static vs Instance]] | [[CSharp - Modifiers]]

---

## 0. Mental Model

| Idea | Think of it as |
|---|---|
| **LINQ query** | A **recipe**, not a meal. Writing it doesn't cook anything. |
| **Deferred execution** | The recipe is cooked only when someone **eats** (`foreach`, `ToList()`, `Count()`...). |
| **Lambda in LINQ** | The **rule** you hand to the recipe step (`n => n % 2 == 0`). |
| **`IEnumerable<T>` source** | A **conveyor belt** the query pulls items from, one by one. |

> [!tip] Interview one-liner
> "LINQ is a set of C# language features and library APIs for querying and transforming data from different sources using a consistent, type-safe syntax."

---

## 1. What is LINQ and Why Was It Introduced?

**Before LINQ**, each data source had its own way:

| Source | Old approach |
|---|---|
| In-memory collection | `for` / `foreach` loops by hand |
| Database | SQL strings |
| XML | XmlDocument / XPath APIs |

**With LINQ** (C# 3.0, .NET 3.5), one query style works across them, with:
- **Compile-time type checking** (no typos in SQL strings)
- **IntelliSense / editor help**
- **Readable, declarative code** ("what I want", not "how to loop")

```csharp
// Before: manual loop
var evens = new List<int>();
foreach (var n in numbers)
    if (n % 2 == 0) evens.Add(n);

// With LINQ
var evens2 = numbers.Where(n => n % 2 == 0).ToList();
```

> [!warning] Detail that matters
> LINQ is **not one engine that queries every source the same way**. For in-memory collections it runs `IEnumerable<T>` operations in your process. For databases, a **provider** (e.g. EF Core) **translates** the query to SQL. Same syntax, different execution. See section 7.

---

## 2. Technologies That Make LINQ Possible

| Feature | Role in LINQ |
|---|---|
| **Generics** | Work with any element type in a type-safe way (`IEnumerable<T>`) |
| **`IEnumerable<T>`** | The standard "sequence you can iterate" interface that LINQ to Objects works on |
| **Extension methods** | Add `Where`, `Select`, `OrderBy`... to existing types without changing them |
| **Lambda expressions** | Provide the logic: filter rule, sort key, projection |
| **Delegates (`Func`)** | What those lambdas become (see [[CSharp - Delegates and Lambda Expressions]]) |
| **Anonymous types / `var`** | Shape results on the fly (`select new { u.Name, u.Age }`) |
| **`yield return` (iterators)** | How operators produce items lazily, one at a time |

### How extension methods make LINQ work
`Where` is a **static method in a static class** (`System.Linq.Enumerable`), written with `this` on the first parameter so it *looks* like an instance method on any `IEnumerable<T>`.

```csharp
public static class MyLinq
{
    public static IEnumerable<T> MyWhere<T>(this IEnumerable<T> source, Func<T, bool> predicate)
    {
        foreach (var item in source)
            if (predicate(item))
                yield return item;     // hands back ONE item, then pauses
    }
}

var evens = numbers.MyWhere(n => n % 2 == 0);   // same shape as the real Where
```

> [!info] Why this snippet matters
> It shows **why LINQ is lazy**: `yield return` pauses the method after each item, so nothing runs until someone iterates the result. It also explains why a static class (see [[CSharp - Static vs Instance]]) is required for extension methods.

> [!note] `using System.Linq;`
> The LINQ methods live in the `System.Linq` namespace. Modern .NET projects usually include it automatically through implicit usings.

---

## 3. Deferred Execution (Lazy Evaluation)

Most LINQ operators on `IEnumerable<T>` (`Where`, `Select`, `Take`, ...) **do not run when you call them**. They build a **pipeline**. The work happens only when you **iterate** (`foreach`) or call a **terminal operator** (`ToList()`, `Count()`, `First()`...).

```csharp
var numbers = new[] { 1, 2, 3, 4, 5 };

var query = numbers.Where(n => n % 2 == 0);     // only DEFINED here, nothing executed

Console.WriteLine("Query is defined, but not executed yet.");

foreach (var number in query)                   // executed NOW
{
    Console.WriteLine(number);                  // 2, 4
}
```

```mermaid
flowchart LR
    S["Source<br/>1 2 3 4 5"] --> W["Where<br/>even only"]
    W --> T["Take<br/>first 1"]
    T --> E["foreach / ToList / Count<br/>pulls items through"]
```

Nothing flows until the **last step asks for items**. Then each item is pulled through the whole chain, one at a time.

### 3.1 Why is deferred execution useful?
- **No wasted work:** only the items you actually consume are processed.
- **Memory efficient:** no big intermediate lists between steps.
- **Always fresh:** the query reads the source's *current* data each time it runs.
- Enables **infinite / huge sequences** with `Take(...)`.

### 3.2 Deferred execution side effects (know these)

**The query sees changes made after it was defined:**

```csharp
var list = new List<int> { 1, 2, 3 };
var query = list.Where(n => n > 1);

list.Add(10);                                   // changed BEFORE enumeration

Console.WriteLine(string.Join(",", query));     // 2,3,10  (includes the new item)
```

**Captured variables are read at execution time (closure):**

```csharp
int threshold = 2;
var query = list.Where(n => n > threshold);

threshold = 5;                                  // changed BEFORE enumeration
// query now filters with 5, not 2
```

**Every enumeration re-runs the whole query:**

```csharp
var query = list.Where(n =>
{
    Console.WriteLine("checking " + n);
    return n > 1;
});

query.Count();    // runs the query (prints)
query.ToList();   // runs it AGAIN (prints again)
```

> [!warning] Multiple enumeration
> If the source is expensive (a database call, file read, heavy computation), enumerating the same query repeatedly repeats that cost. **Materialize once** with `ToList()` / `ToArray()` and reuse the result.

---

## 4. Immediate Execution and Materialization

**Materialization** = forcing the lazy pipeline to run and store the results in memory.

```csharp
var query = numbers.Where(n => n % 2 == 0);    // lazy
var asList = query.ToList();                    // executed now; values are in memory
var asArray = query.ToArray();                  // executed now
```

### Execution type by operator

| Category | Operators | Behavior |
|---|---|---|
| **Deferred, streaming** | `Where`, `Select`, `SelectMany`, `Take`, `Skip`, `TakeWhile`, `Concat`, `Zip`, `Cast`, `OfType` | Lazy. Produces items one at a time as you iterate |
| **Deferred, buffering** | `OrderBy`, `ThenBy`, `GroupBy`, `Reverse`, `Join` (inner side) | Lazy until you start, but must **read all input** before giving the first item |
| **Immediate (terminal)** | `ToList`, `ToArray`, `ToDictionary`, `ToHashSet`, `Count`, `Sum`, `Min`, `Max`, `Average`, `Aggregate`, `First`, `Single`, `Any`, `All`, `Contains`, `ElementAt` | Runs the query **right now** and returns a result |

> [!tip] Memory aid
> If the method **returns a sequence** (`IEnumerable<T>`), it is almost always **deferred**. If it returns a **single value or a concrete collection** (`int`, `T`, `List<T>`, `bool`), it is **immediate**.

---

## 5. Query Syntax vs Method Syntax

Both do the same job. The compiler translates query syntax into method calls, so they **compile to the same thing**.

```csharp
// Query syntax: SQL-like
var result = from u in users
             where u.Age >= 18
             orderby u.Name
             select u.Name;

// Method syntax (lambda / fluent): chained extension methods
var result2 = users
    .Where(u => u.Age >= 18)
    .OrderBy(u => u.Name)
    .Select(u => u.Name);
```

| | Query syntax | Method syntax |
|---|---|---|
| Looks like | SQL (`from ... where ... select`) | Chained method calls with lambdas |
| Must end with | `select` or `group` | Nothing required (`Select` optional if you want the item itself) |
| Good for | Complex `join`, multiple `from`, `let` | Everything; more concise and common |
| Covers all operators? | **No** (`Take`, `Skip`, `Count`, `First`, `ToList`, `Distinct`... need method syntax) | **Yes** |
| Mixing | Allowed: wrap the query in parentheses and call a method | |

```csharp
// Mixing both styles
int count = (from u in users where u.Age >= 18 select u).Count();
```

> [!note] Naming
> "Method syntax" (also called fluent or extension-method syntax) is the usual name for the lambda-based form.

> [!info] Query syntax keywords
> `from`, `where`, `select`, `orderby`, `group ... by`, `join ... on ... equals`, `let` (store an intermediate value), `into` (continue a query after a group/join).

---

## 6. Essential Operators (Quick Reference)

### 6.1 Filtering, projection, ordering

```csharp
users.Where(u => u.Age >= 18)              // filter
users.Select(u => u.Name)                  // project (transform each item)
users.OrderBy(u => u.Age)                  // sort ascending
     .ThenByDescending(u => u.Name)        // secondary sort
users.Take(5)                              // first 5
users.Skip(10).Take(5)                     // paging
users.Distinct()                           // remove duplicates
```

### 6.2 `Select` vs `SelectMany`

| | Result | Use when |
|---|---|---|
| `Select` | One output per input (can create nested collections) | Transform each item |
| `SelectMany` | **Flattens** nested collections into one sequence | Each item contains a collection |

```csharp
var orders = users.Select(u => u.Orders);        // sequence of collections (nested)
var flat   = users.SelectMany(u => u.Orders);    // one flat sequence of orders
```

### 6.3 Grouping and joining

```csharp
var byAge = users.GroupBy(u => u.Age);           // sequence of groups (key + items)
foreach (var g in byAge)
    Console.WriteLine($"{g.Key}: {g.Count()}");

var joined = users.Join(orders,
                        u => u.Id,               // key from users
                        o => o.UserId,           // key from orders
                        (u, o) => new { u.Name, o.Total });
```

### 6.4 Quantifiers and aggregation

```csharp
users.Any()                       // is there at least one?
users.Any(u => u.Age > 60)        // does any match?
users.All(u => u.Age >= 18)       // do all match?
users.Count(u => u.IsActive)
orders.Sum(o => o.Total)
orders.Max(o => o.Total)
```

### 6.5 Picking one element: pick the right one

| Method | If none found | If more than one | Use when |
|---|---|---|---|
| `First()` | **Throws** | Returns the first | You expect at least one |
| `FirstOrDefault()` | Returns default (`null`/0) | Returns the first | Might not exist |
| `Single()` | **Throws** | **Throws** | Exactly one must exist (e.g. by unique ID) |
| `SingleOrDefault()` | Returns default | **Throws** | Zero or one allowed |
| `Last()` / `LastOrDefault()` | Same idea, but from the end | | |

> [!tip] Prefer `Any()` over `Count() > 0`
> `Any()` stops at the first match. `Count()` may walk the whole sequence.

---

## 7. LINQ Providers: `IEnumerable<T>` vs `IQueryable<T>`

The **same syntax** behaves differently depending on the source type.

| | `IEnumerable<T>` (LINQ to Objects) | `IQueryable<T>` (e.g. EF Core) |
|---|---|---|
| Methods come from | `Enumerable` | `Queryable` |
| Lambda becomes | **Delegate** (`Func`) | **Expression tree** (`Expression<Func>`) |
| Runs | **In memory**, in your app | **Translated** (e.g. to SQL) and run by the data source |
| Typical source | `List<T>`, arrays, dictionaries | `DbSet<T>`, database tables |

```csharp
db.Users.Where(u => u.Age > 18).ToList();   // filter becomes SQL: WHERE Age > 18
db.Users.ToList().Where(u => u.Age > 18);   // loads ALL rows first, filters in memory
```

> [!warning] Placement of `ToList()` / `AsEnumerable()` matters
> With EF Core, call these **after** your filtering, not before, or you pull the whole table into memory. Full explanation: see section 3.6 in [[CSharp - Delegates and Lambda Expressions]].

### Other LINQ flavors
| Flavor | Source | Note |
|---|---|---|
| **LINQ to Objects** | In-memory collections | Most common |
| **LINQ to Entities / EF Core** | Databases | Translated to SQL |
| **LINQ to XML** | `XDocument`, `XElement` | Query XML trees |
| **PLINQ** | `AsParallel()` on a collection | Parallel version of LINQ to Objects |

---

## 8. Pitfalls

> [!warning] Watch out
> - **Forgetting it's lazy:** a query variable is not the result. Printing it or checking it doesn't run what you expect until enumerated.
> - **Multiple enumeration:** each `foreach`/`Count()` on a deferred query re-executes it. Cache with `ToList()` when the source is costly.
> - **Source changes between definition and execution:** results reflect the *latest* data and the *latest* captured variable values.
> - **Modifying a collection while enumerating it** throws `InvalidOperationException`. Materialize first (`ToList()`), then modify.
> - **`First()` / `Single()` on empty or multiple results** throw. Use the `OrDefault` versions when absence is possible, and handle `null`.
> - **`ToList()` too early with EF Core:** loads everything, then filters in memory.
> - **Side effects inside `Select`/`Where`** (modifying state, logging) are risky because the code may run zero, one, or many times.
> - **Null source:** calling LINQ on a `null` collection throws `ArgumentNullException`.
> - **Non-generic collections** (`ArrayList`) don't have LINQ methods directly. Use `Cast<T>()` or `OfType<T>()` first.
> - **Over-chaining:** very long chains hurt readability. Break into named steps.

---

## 9. Interview Section

### 9.1 Main question: "What is LINQ? Explain deferred execution."

> [!quote] Say this (45-60 sec answer)
> "LINQ stands for Language Integrated Query. It's a set of C# language features and library APIs that let you query and transform data from different sources, such as collections, databases, and XML, using one consistent, type-safe syntax with compile-time checking.
>
> It's built on generics, `IEnumerable<T>`, extension methods like `Where`, `Select` and `OrderBy`, and lambda expressions that supply the logic.
>
> A key concept is **deferred execution**: operators like `Where`, `Select` and `Take` don't run when you call them. They just build a pipeline, and the work happens only when I iterate with `foreach` or call a terminal operator like `ToList()`, `Count()` or `First()`. That's memory-efficient, but it means the query re-runs on every enumeration and sees the latest data, so I call `ToList()` once when I need a snapshot.
>
> Also, LINQ isn't one engine: with `IEnumerable<T>` the lambda becomes a delegate and runs in memory, while with `IQueryable<T>`, like EF Core, it becomes an expression tree that gets translated to SQL."

### 9.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is deferred execution?
> The query isn't executed when it's defined, only when its results are requested (by `foreach` or an immediate operator like `ToList()`). Operators like `Where` and `Select` just build a pipeline.

> [!question]- Which LINQ methods execute immediately?
> Those that return a single value or a concrete collection: `ToList`, `ToArray`, `ToDictionary`, `Count`, `Sum`, `Min`, `Max`, `Average`, `First`, `Single`, `Any`, `All`, `Contains`. Methods that return `IEnumerable<T>` are generally deferred.

> [!question]- What does `ToList()` do and why use it?
> It forces the lazy query to run immediately and stores the results in a `List<T>` in memory. Use it to take a snapshot, avoid re-running an expensive query, or safely modify the source while iterating the results.

> [!question]- Query syntax vs method syntax?
> Query syntax is SQL-like (`from ... where ... select`); method syntax chains extension methods with lambdas. The compiler translates query syntax into method calls, so they compile to the same thing. Method syntax covers every operator, while query syntax doesn't cover things like `Take`, `Skip`, `Count`, or `ToList`. Query syntax is nicer for complex joins and `let`.

> [!question]- Which interface do LINQ to Objects queries work on?
> `IEnumerable<T>`. The LINQ operators are extension methods on it, defined in `System.Linq.Enumerable`.

> [!question]- Why are extension methods important for LINQ?
> They let LINQ add `Where`, `Select`, `OrderBy` and so on to every `IEnumerable<T>` without modifying those types, which is what makes the fluent chaining possible.

> [!question]- `Select` vs `SelectMany`?
> `Select` produces one output per input item (so nested collections stay nested). `SelectMany` flattens nested collections into a single sequence.

> [!question]- `First` vs `FirstOrDefault` vs `Single` vs `SingleOrDefault`?
> `First` throws if empty, returns the first match. `FirstOrDefault` returns default if empty. `Single` requires exactly one match and throws on zero or many. `SingleOrDefault` allows zero (returns default) but throws on more than one.

> [!question]- `IEnumerable<T>` vs `IQueryable<T>`?
> `IEnumerable<T>` runs in memory with delegates (`Func`). `IQueryable<T>` builds an expression tree that a provider (like EF Core) translates to SQL and runs at the data source. Calling `ToList()` or `AsEnumerable()` on an `IQueryable<T>` switches to in-memory processing.

> [!question]- Why is `Any()` preferred over `Count() > 0`?
> `Any()` can stop at the first matching element, while `Count()` may need to enumerate everything (or run a `COUNT` query).

> [!question]- What happens if the source collection changes after defining a query?
> Because of deferred execution, the query reads the data at execution time, so it reflects the changes (including captured variable values). Materialize with `ToList()` for a snapshot.

> [!question]- Do all LINQ operators stream lazily?
> No. Some are deferred but buffering, such as `OrderBy`, `GroupBy` and `Reverse`. They must read the entire input before producing the first output item. `Where`, `Select` and `Take` stream item by item.

> [!question]- How would you implement your own `Where`?
> An extension method on `IEnumerable<T>` that loops over the source and uses `yield return` for each item matching the predicate. `yield return` is what makes it lazy.

### 9.3 Self-test (cover the answers)

- [ ] Define LINQ in one sentence and name 4 technologies it relies on.
- [ ] Explain deferred execution with a 3-line code example.
- [ ] Name 4 operators that execute immediately and 4 that are deferred.
- [ ] Why does a LINQ query re-run each time you enumerate it?
- [ ] Query syntax vs method syntax: three differences.
- [ ] `Single` vs `First`: when to use which?
- [ ] `Select` vs `SelectMany` with an example.
- [ ] Why is `db.Users.ToList().Where(...)` a problem?
- [ ] How does `yield return` make an operator lazy?
- [ ] Which operators buffer even though they are deferred?

---

## 10. Quick Summary

```
LINQ           Language Integrated Query: type-safe querying of collections, DBs, XML
BUILT ON       Generics + IEnumerable<T> + Extension methods + Lambdas (+ yield, anonymous types)

DEFERRED       Where, Select, Take, Skip, OrderBy, GroupBy ... (return sequences; run when iterated)
IMMEDIATE      ToList, ToArray, Count, Sum, First, Single, Any, All ... (return values/collections)

LAZY RULES     Query = recipe | re-runs on each enumeration | sees latest data | ToList() = snapshot
SYNTAX         Query (from..where..select) and Method (.Where().Select()) compile to the same code
PROVIDERS      IEnumerable = delegates, in memory | IQueryable = expression trees, translated (SQL)
PICK ONE       First (throws) | FirstOrDefault | Single (exactly one) | SingleOrDefault
```

---

## 11. Related Notes
- [[CSharp - Delegates and Lambda Expressions]]
- [[CSharp - Static vs Instance]]
- [[CSharp - Modifiers]]
- [[C# - Extension Methods]]
- [[C# - Iterators and yield]]
- [[C# - IEnumerable vs IQueryable]]
- [[C# - Entity Framework Core]]
