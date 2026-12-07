---
title: C# - LINQ More Operations (Single Values, Distinct, GroupBy, SelectMany, Join, Aggregates)
tags: [csharp, linq, single, first, distinct, groupby, selectmany, join, aggregates, interview]
aliases: [First vs Single, ElementAt, Distinct, DistinctBy, GroupBy, SelectMany, Join, Sum Min Max Average, DefaultIfEmpty]
created: 2026-12-01
status: reviewed
---

# C# - LINQ More Operations

> [!abstract] One-line summary
> Three groups of everyday LINQ operators: **(1)** picking **one element** (`ElementAt`, `First`, `Single` and their `OrDefault` versions), **(2)** **reshaping sets** (`Distinct`, `GroupBy`, `SelectMany`, `Join`), and **(3)** **aggregates** (`Sum`, `Min`, `Max`, `Average`) including what happens on **empty** sequences.

Related: [[CSharp - LINQ]] | [[CSharp - LINQ Core Operations (Select, Where, OrderBy)]] | [[CSharp - Delegates and Lambda Expressions]]

> [!info] How to read this note
> The core explanations and code from the lessons are kept in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Quick Map

| Group                     | Operators                                                       | Execution                            |
| ------------------------- | --------------------------------------------------------------- | ------------------------------------ |
| **Pick one element**      | `ElementAt`, `First`, `Last`, `Single` (+ `OrDefault` versions) | **Immediate** (returns an element)   |
| **Remove duplicates**     | `Distinct`, `DistinctBy`                                        | Deferred, streaming                  |
| **Group**                 | `GroupBy`                                                       | Deferred, buffering                  |
| **Flatten**               | `SelectMany`                                                    | Deferred, streaming                  |
| **Combine two sequences** | `Join`                                                          | Deferred, buffers the inner sequence |
| **Aggregate**             | `Sum`, `Min`, `Max`, `Average`                                  | **Immediate** (returns one value)    |

---

# Part 1: Selecting Single Values from `IEnumerable<T>`

When working with LINQ and `IEnumerable<T>`, there are various methods to select a **single element** from a sequence. Each method serves a specific purpose and behaves differently depending on whether the collection contains **multiple matching elements, no elements, or is empty**.

## 1.1 `ElementAt` / `ElementAtOrDefault`

- `ElementAt(int index)` retrieves the element at the specified index in the sequence. It **throws an exception** if the index is out of bounds.
- `ElementAtOrDefault(int index)` retrieves the element at the specified index, but if the index is out of bounds, it **returns the default value** (e.g., `null` for reference types).

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };

// Using ElementAt
int numberAtIndex2 = numbers.ElementAt(2); // returns 3
int numberOutOfRange = numbers.ElementAtOrDefault(10); // returns 0 (default for int)
```

- Use `ElementAt` when you **know the index is valid**.
- Use `ElementAtOrDefault` when you're **unsure** if the index will exist in the collection. If it's not there, you'll get the default value for the specified type (either `null` for reference types or the default value for value types).

> [!note] Add-on
> - `ElementAt` throws `ArgumentOutOfRangeException` when the index is invalid.
> - For a `List<T>` or array, just use the indexer (`numbers[2]`). `ElementAt` is mainly for plain `IEnumerable<T>` sequences, where it has to walk the sequence to reach the position.

## 1.2 `First` / `FirstOrDefault`

- `First` returns the first element of a sequence. It **throws an exception if the sequence is empty**.
- `FirstOrDefault` returns the first element of a sequence, or the **default value** (e.g., `null` for reference types) if the sequence is empty.

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };

// Using First
int firstNumber = numbers.First(); // returns 1
int emptyFirst = new List<int>().First(); // throws an exception

// Using FirstOrDefault
int firstOrDefaultNumber = numbers.FirstOrDefault(); // returns 1
int emptyFirstOrDefault = new List<int>().FirstOrDefault(); // returns 0 (default for int)
```

## 1.3 `Single` / `SingleOrDefault`

- `Single` returns the single element of a sequence. It **throws an exception if the sequence is empty or if there is more than one** matching element.
- `SingleOrDefault` returns the single element of a sequence, or the **default value** if the sequence is empty. It **throws an exception if more than one** element exists.

```csharp
var singleNumberList = new List<int> { 42 };

// Using Single
int singleNumber = singleNumberList.Single(); // returns 42
int noNumber = new List<int>().Single(); // throws an exception
int multipleNumbers = new List<int> { 1, 2 }.Single(); // throws an exception

// Using SingleOrDefault
int singleOrDefaultNumber = singleNumberList.SingleOrDefault(); // returns 42
int emptySingleOrDefault = new List<int>().SingleOrDefault(); // returns 0 (default for int)
int multipleSingleOrDefault = new List<int> { 1, 2 }.SingleOrDefault(); // throws an exception
```

## 1.4 `First`, `FirstOrDefault`, `Single`, and `SingleOrDefault` can take an optional predicate

Using a predicate to check if the number is even:

```csharp
var singleEvenNumberList = new List<int> { 41, 42 };

// Using Single
int singleNumber = singleEvenNumberList.Single(n => n % 2 == 0); // returns 42
int noNumber = new List<int>().Single(n => n % 2 == 0); // throws an exception
int multipleNumbers = new List<int> { 1, 2, 3, 4 }.Single(n => n % 2 == 0); // throws an exception

// Using SingleOrDefault
int singleOrDefaultNumber = singleEvenNumberList.SingleOrDefault(n => n == 0); // returns 42
int emptySingleOrDefault = new List<int>().SingleOrDefault(n => n == 0); // returns 0 (default for int)

int multipleSingleOrDefault = new List<int> { 1, 2, 3, 4 }.SingleOrDefault(n => n % 2 == 0); // throws an exception
```

> [!warning] Correction to the example above
> `singleEvenNumberList.SingleOrDefault(n => n == 0)` actually returns **0**, not 42, because neither 41 nor 42 equals 0, so nothing matches and you get the default. To get 42 the predicate must be `n % 2 == 0`.

## 1.5 Behavior Table (the one to memorize)

| Method | Empty / no match | Exactly one match | More than one match |
|---|---|---|---|
| `First` | **Throws** | Returns it | Returns the **first** |
| `FirstOrDefault` | Default (`null` / 0) | Returns it | Returns the **first** |
| `Single` | **Throws** | Returns it | **Throws** |
| `SingleOrDefault` | Default (`null` / 0) | Returns it | **Throws** |
| `ElementAt(i)` | **Throws** (bad index) | Returns item at `i` | n/a |
| `ElementAtOrDefault(i)` | Default (bad index) | Returns item at `i` | n/a |

> [!tip] Memory aid
> - **First**: "I just want one, the first is fine." Never complains about *too many*.
> - **Single**: "There must be exactly one." Complains about *none* **and** *too many*.
> - **OrDefault**: only changes the **"none"** case (throw becomes default). It does **not** relax the "too many" rule of `Single`.

> [!note] Add-on: details worth knowing
> - **Exception type:** `First`/`Single` on none or many throw `InvalidOperationException` (message like "Sequence contains no elements" or "more than one element").
> - **Default ambiguity:** `FirstOrDefault()` on a list of ints returns `0` for "nothing found", which is indistinguishable from a real `0`. For value types, consider `Any()` first, or use nullable projections.
> - **Cost:** `First` stops at the first match. `Single` must keep going to confirm there isn't a second match, so it scans more.
> - **Order:** "first" only means something if the order is defined. On unordered data (especially databases) add `OrderBy(...)` before `First`.
> - **EF Core:** `First` translates to a `TOP 1`-style query, and `Single` to a `TOP 2` query (it fetches two rows to detect duplicates).
> - **`Last` / `LastOrDefault`** exist too and work like `First`, from the end.
> - **Newer overloads:** `FirstOrDefault(defaultValue)` lets you supply your own default (e.g. `-1`), and `ElementAt(^1)` supports index-from-end.

## 1.6 Here Be Dragons with `First` / `FirstOrDefault`

While `First` and `FirstOrDefault` can be useful, they come with a caveat: they return the **first matching element** in a sequence, **even if multiple elements match** the condition. That sounds reasonable since it's called `First` after all, but it's a **code smell**. This can introduce subtle bugs if you assume the collection only contains one matching element but it actually contains more.

> [!quote] 🌶️🌶️🌶️ Author's opinion
> In most scenarios, the course author overwhelmingly prefers `Single` or `SingleOrDefault`. These methods are **explicit in their expectations**: they demand that the sequence contains only one matching element, which can help avoid subtle bugs and improve code clarity. By using `Single`, you can ensure that your logic enforces **uniqueness**, avoiding cases where multiple elements are incorrectly returned.

### Example

```csharp
var employees = new List<Employee>
{
    new Employee { Id = 1, Name = "John" },
    new Employee { Id = 1, Name = "Jane" }
};

// Using First
Employee firstEmployee = employees.First(e => e.Id == 1); // returns "John"

// Potentially dangerous assumption:
Employee singleEmployee = employees.FirstOrDefault(e => e.Id == 1); // returns "John", but there are two employees with Id == 1
```

In this case, `First` would return the first employee it finds ("John"), but it ignores that there is another employee with the same ID ("Jane"). If your logic assumes there should only be one match, using `Single` would be a safer option, as it would throw an exception if multiple matches are found.

> [!quote] 🌶️🌶️🌶️ Author's opinion
> Some developers go too far to avoid exceptions in their code, to the point of writing software that is **technically incorrect**. Exceptions are not bad: it's better to have an exception thrown than to introduce a subtle bug that puts a production system in an incorrect state.

> [!tip] Add-on: balanced rule of thumb
> - Expecting **exactly one** (lookup by unique ID)? → `Single` / `SingleOrDefault`. Duplicates mean a data bug you want to hear about.
> - Genuinely want "the first one by some ordering" (latest, cheapest, oldest)? → `OrderBy(...).First()` is correct and intentional.
> - Just checking existence? → `Any()`, not `FirstOrDefault() != null`.

---

# Part 2: Other Important LINQ Methods

These methods provide more complex querying capabilities, such as **combining data from multiple sources, grouping like objects, or flattening nested collections**.

## 2.1 `Distinct`

`Distinct` removes **duplicate elements** from a sequence, returning only unique values. Useful when you want to ensure the resulting collection contains no repeated items.

```csharp
var numbers = new[] { 1, 2, 3, 2, 4, 4, 5 };

var distinctNumbers = numbers.Distinct();

foreach (var number in distinctNumbers)
{
    Console.WriteLine(number);
}

//output: 
// 1
// 2
// 3
// 4
// 5
```

This also works with **anonymous types and records** naturally:

```csharp
var employees = new[]
{
    new { Name = "John", Department = "HR" },
    new { Name = "Jane", Department = "Finance" },
    new { Name = "Mike", Department = "IT" },
    new { Name = "John", Department = "HR" }, // Duplicate
    new { Name = "Sara", Department = "HR" }
};

var distinctEmployees = employees.Distinct();

foreach (var employee in distinctEmployees)
{
    Console.WriteLine($"{employee.Name} from {employee.Department}");
}

//output:
//John from HR
//Jane from Finance
//Mike from IT
//Sara from HR
```

> [!info] Remember: why does it "just work" for anonymous types and records?
> `Distinct` uses **equality** to decide what is a duplicate. Anonymous types and records have **structural (value-based) equality** built in, so identical values are duplicates. A normal class uses **reference equality** by default, so two separate objects with the same data are *not* duplicates. That is the problem the next section solves.

### Using `Distinct` with a Custom Class (`Employee`) and `IEqualityComparer<T>`

When working with a custom class (like `Employee`), you need to define **how two instances of that class should be compared**. This is where `IEqualityComparer<T>` comes into play.

```csharp
public class EmployeeEqualityComparer : IEqualityComparer<Employee>
{
    public bool Equals(Employee x, Employee y)
    {
        if (x == null || y == null)
            return false;

        // Compare based on Name and Department
        return x.Name == y.Name && x.Department == y.Department;
    }

    public int GetHashCode(Employee obj)
    {
        if (obj == null)
            return 0;

        // Combine Name and Department into a unique hash code
        return (obj.Name + obj.Department).GetHashCode();
    }
}
```

Now pass it to `Distinct` so it can use it:

```csharp
public class Employee
{
    public string Name { get; set; }
    public string Department { get; set; }
}

var employees = new[]
{
    new Employee { Name = "John", Department = "HR" },
    new Employee { Name = "Jane", Department = "Finance" },
    new Employee { Name = "Mike", Department = "IT" },
    new Employee { Name = "John", Department = "HR" }, // Duplicate
    new Employee { Name = "Sara", Department = "HR" }
};

// Use Distinct with a custom comparer for Employee objects
var distinctEmployees = employees.Distinct(new EmployeeEqualityComparer());

foreach (var employee in distinctEmployees)
{
    Console.WriteLine($"{employee.Name} from {employee.Department}");
}

//output:
//John from HR
//Jane from Finance
//Mike from IT
//Sara from HR
```

> [!quote] 🌶️🌶️🌶️ Author's opinion
> The author rarely bothers implementing their own `IEqualityComparer<T>`. If equality members are needed (which is often not the case), use the code-generation tooling built into the IDE (e.g. Rider) to autogenerate them.

> [!note] Add-on: the comparer's two methods
> - `Equals` decides if two items are the same. `GetHashCode` must return the **same hash for items that are equal** (it's used to bucket items quickly, like a `HashSet`).
> - A safer hash than string concatenation is `HashCode.Combine(obj.Name, obj.Department)`, since concatenating can mix up values like `"ab" + "c"` and `"a" + "bc"` (still correct because `Equals` has the final say, but needlessly collision-prone).
> - Other ways to get the same result: override `Equals`/`GetHashCode` on the class, or make `Employee` a `record`.

### `DistinctBy`

Last note: there is a `DistinctBy` method (added in recent .NET versions) that allows you to **specify a property** to use for the distinct comparison:

```csharp
var employees = new[]
{
    new Employee { Name = "John", Department = "HR" },
    new Employee { Name = "Jane", Department = "Finance" },
    new Employee { Name = "Mike", Department = "IT" },
    new Employee { Name = "John", Department = "HR" }, // Duplicate
    new Employee { Name = "Sara", Department = "HR" }
};
var distinctEmployees = employees.DistinctBy(e => e.Name);
```

> [!tip] Add-on: `DistinctBy` keeps the first item per key
> Here it keeps the first "John" and drops the later one. It is usually the easiest solution for custom classes: no comparer needed. `Distinct` and `DistinctBy` are deferred and stream items as they go (they remember what they've seen in a hash set).

## 2.2 `GroupBy`

`GroupBy` is very valuable when you need to **group similar objects together**. It allows you to categorize elements into groups.

### Example

```csharp
var employees = new[]
{
    new { Name = "John", Department = "HR" },
    new { Name = "Jane", Department = "Finance" },
    new { Name = "Mike", Department = "IT" },
    new { Name = "Sara", Department = "HR" }
};

var grouped = employees.GroupBy(e => e.Department);

foreach (var group in grouped)
{
    Console.WriteLine($"Department: {group.Key}");
    foreach (var employee in group)
    {
        Console.WriteLine($"- {employee.Name}");
    }
}

//output: 
//Department: HR
//- John
//- Sara
//Department: Finance
//- Jane
//Department: IT
//- Mike
```

In this example, employees are grouped by their department. `GroupBy` returns a **collection of groups**, where each group contains elements that share the same **key** (in this case, the department).

> [!info] Remember: the shape of the result
> ```
> GroupBy(e => e.Department)  ->  sequence of groups
>
>   Key = "HR"       -> [ John, Sara ]
>   Key = "Finance"  -> [ Jane ]
>   Key = "IT"       -> [ Mike ]
> ```
> Each group is an `IGrouping<TKey, TElement>`: it has a `.Key` property **and** is itself enumerable (you loop over it to get its items). Groups appear in the order their key was **first seen**.

> [!tip] Add-on: the most common follow-up is summarizing each group
> ```csharp
> var summary = employees
>     .GroupBy(e => e.Department)
>     .Select(g => new { Department = g.Key, Count = g.Count() });
> ```
> `GroupBy` is **deferred but buffering**: it reads the whole input before returning the first group. If you want a **dictionary-like lookup** instead, `ToLookup(...)` builds the groups immediately.

## 2.3 `SelectMany`

`SelectMany` **flattens a collection of collections into a single sequence**. Useful when objects contain other collections and you want to "unzip" them.

### Example

```csharp
var managers = new[]
{
    new { ManagerName = "John", Employees = new[] { "Mike", "Jane" } },
    new { ManagerName = "Sara", Employees = new[] { "Peter", "Chris" } }
};

var allEmployees = managers.SelectMany(m => m.Employees);

foreach (var employee in allEmployees)
{
    Console.WriteLine(employee);
}
```

In this example, `SelectMany` flattens the employee arrays from each manager into a single sequence of employees.

> [!info] Remember: `Select` vs `SelectMany` on the same data
> ```csharp
> managers.Select(m => m.Employees);       // 2 items: [Mike, Jane] and [Peter, Chris] (nested)
> managers.SelectMany(m => m.Employees);   // 4 items: Mike, Jane, Peter, Chris (flat)
> ```
> `Select` keeps one output per input. `SelectMany` merges all the inner collections into one sequence.
>
> There is also an overload that lets you keep the parent info while flattening:
> `managers.SelectMany(m => m.Employees, (m, e) => new { m.ManagerName, Employee = e })`

## 2.4 `Join`

`Join` combines data from **two sequences based on a common key**.

```csharp
var employees = new[]
{
    new { EmployeeId = 1, Name = "John", DepartmentId = 1 },
    new { EmployeeId = 2, Name = "Jane", DepartmentId = 2 },
    new { EmployeeId = 3, Name = "Mike", DepartmentId = 3 }
};

var departments = new[]
{
    new { DepartmentId = 1, Department = "HR" },
    new { DepartmentId = 2, Department = "Finance" },
    new { DepartmentId = 3, Department = "IT" }
};

//query syntax
var result = from e in employees
             join d in departments on e.DepartmentId equals d.DepartmentId
             select new { e.Name, d.Department };

foreach (var item in result)
{
    Console.WriteLine($"{item.Name} works in {item.Department}");
}

//lambda syntax
var result = employees.Join(departments,
                            e => e.DepartmentId,
                            d => d.DepartmentId,
                            (e, d) => new { e.Name, d.Department });

foreach (var item in result)
{
    Console.WriteLine($"{item.Name} works in {item.Department}");
}
```

> [!warning] Correction: variable name clash
> Both versions declare `var result` in the same scope, so that exact snippet won't compile. Show them as two alternatives, or rename one (`resultQuery` / `resultMethod`).

> [!quote] 🌶️🌶️🌶️ Author's opinion
> The author almost never uses `Join` in LINQ because they usually don't have to (and because the syntax for joins is clumsy). Joins in LINQ may also be the best use case for query syntax, but still not used much.

> [!note] Add-on: how to read the lambda `Join`
> `Join(inner, outerKeySelector, innerKeySelector, resultSelector)`
> 1. **inner:** the second sequence (`departments`)
> 2. **outerKeySelector:** the key from the first sequence (`e => e.DepartmentId`)
> 3. **innerKeySelector:** the matching key from the second (`d => d.DepartmentId`)
> 4. **resultSelector:** how to build each combined result (`(e, d) => new { ... }`)
>
> Facts: `Join` is an **inner join** (items with no match are dropped). A left join needs `GroupJoin` + `DefaultIfEmpty`. With **EF Core**, relationships are usually navigated through properties (`e.Department.Name`) instead of writing joins by hand, which is why many developers rarely need `Join`.

---

# Part 3: Aggregate Methods

Aggregate methods provide an easy way to perform **calculations over a sequence**. They compute sums, averages, and find maximum or minimum values. The caveat to watch out for is **handling empty sets**.

## 3.1 `Sum`

`Sum` calculates the sum of all elements in a collection. Works on numeric types (integers, doubles, etc.).

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };
int totalSum = numbers.Sum(); // returns 15
```

## 3.2 `Max` / `Min`

- `Max` finds the maximum value in a collection.
- `Min` finds the minimum value in a collection.

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };
int maxNumber = numbers.Max(); // returns 5
int minNumber = numbers.Min(); // returns 1
```

## 3.3 `Average`

`Average` calculates the mean of a collection of numeric values.

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };
double average = numbers.Average(); // returns 3
```

> [!tip] Add-on: using these with objects (the usual real-world form)
> Pass a selector for the property to aggregate:
> ```csharp
> decimal payroll = employees.Sum(e => e.Salary);
> double avgAge   = employees.Average(e => e.Age);   // Average of ints returns double
> var oldest      = employees.MaxBy(e => e.Age);     // MaxBy/MinBy return the ELEMENT, not the value
> ```
> `Max(e => e.Age)` gives you the **age**; `MaxBy(e => e.Age)` gives you the **employee** with that age.

## 3.4 Exceptions with Empty Sets

When dealing with empty collections, aggregate methods can throw an exception.

```csharp
var emptyList = new List<int>();
int sumOfEmpty = emptyList.Sum(); // throws InvalidOperationException
```

> [!warning] Correction: `Sum` does NOT throw on an empty sequence
> The comment above is wrong for `Sum`. On an empty sequence:
>
> | Method | Empty `int` sequence |
> |---|---|
> | `Sum()` | Returns **0** (no exception) |
> | `Max()` | **Throws** `InvalidOperationException` |
> | `Min()` | **Throws** `InvalidOperationException` |
> | `Average()` | **Throws** `InvalidOperationException` |
>
> For **nullable** element types (e.g. `int?`), `Max`, `Min` and `Average` return `null` instead of throwing. So the empty-set danger is real for `Max`, `Min` and `Average`, but not for `Sum`.

## 3.5 Using `DefaultIfEmpty`

The `DefaultIfEmpty` method lets you handle empty sequences gracefully by **providing a default value**. This is particularly useful with aggregate methods to avoid exceptions on empty collections.

```csharp
var emptyList = new List<int>();
int safeSum = emptyList.DefaultIfEmpty(0).Sum(); // returns 0
int safeMax = emptyList.DefaultIfEmpty(0).Max(); // returns 0

//these would throw an exception:
int exceptional = emptyList.Sum();
```

> [!warning] Correction on the last line
> `emptyList.Sum()` returns `0` and would **not** throw. The line that would throw here is `emptyList.Max()` (or `Min()` / `Average()`).

> [!note] Add-on: choose the empty-case behavior deliberately
> `DefaultIfEmpty(0).Max()` returns `0` for an empty list, but `0` could be misleading (it looks like a real maximum). Alternatives:
> ```csharp
> int? max = numbers.Select(n => (int?)n).Max();   // null when empty: "no data" is visible
> int max2 = numbers.Any() ? numbers.Max() : -1;   // explicit rule for the empty case
> ```
> - `DefaultIfEmpty()` with no argument inserts `default(T)` (0 for `int`, `null` for reference types) when the sequence is empty.
> - **Overflow:** `Sum` on `int` throws `OverflowException` if the total exceeds `int.MaxValue`. Sum into `long` instead: `numbers.Sum(n => (long)n)`.

---

## 4. Pitfalls Summary

> [!warning] Watch out
> - **`First` hides duplicates.** If there should be only one match, use `Single` so duplicate data fails loudly.
> - **`OrDefault` only softens "none".** `SingleOrDefault` still throws when there are multiple matches.
> - **Default value ambiguity:** `FirstOrDefault()` on value types returns `0`/`false`, which may be a real value.
> - **`Distinct` on classes without equality** won't remove duplicates (reference equality). Use `DistinctBy`, a comparer, an `Equals` override, or a `record`.
> - **`GetHashCode` must match `Equals`** in a custom comparer.
> - **`GroupBy` returns groups, not a list of items.** Loop the groups, then loop inside each (`g.Key` + items).
> - **`Select` vs `SelectMany`:** `Select` gives you nested collections, `SelectMany` flattens.
> - **`Join` is an inner join.** Unmatched items disappear.
> - **Empty sequences:** `Max`, `Min`, `Average` throw on an empty non-nullable sequence. `Sum` returns 0.
> - **`DefaultIfEmpty(0)`** hides "no data" behind a possibly misleading `0`.
> - **`int` overflow** in `Sum` throws. Use `long` for big totals.
> - **Exceptions aren't the enemy.** A thrown exception beats a silent wrong answer.

---

## 5. Interview Section

### 5.1 Main question: "First vs Single? When would you use each?"

> [!quote] Say this (30-45 sec answer)
> "`First` returns the first matching element and throws only if there are none, so it silently ignores extra matches. `Single` expects **exactly one** match and throws if there are none **or** more than one. The `OrDefault` versions return a default value instead of throwing when nothing matches, but `SingleOrDefault` still throws on multiple matches.
>
> I use `Single`/`SingleOrDefault` when uniqueness is part of the rule, like a lookup by unique ID, because duplicates then show up as a loud error instead of a subtle bug. I use `First` when I genuinely want the first by some ordering, like `OrderBy(...).First()`. And if I only need to check existence I use `Any()`."

### 5.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- `ElementAt` vs `ElementAtOrDefault`?
> `ElementAt` throws if the index is out of range; `ElementAtOrDefault` returns the default value (`null` for reference types, `0` for `int`).

> [!question]- Why is `FirstOrDefault` sometimes a code smell?
> It returns the first match even if several exist, so you can silently work with the wrong record when you assumed uniqueness. `Single`/`SingleOrDefault` enforce that assumption.

> [!question]- Does `SingleOrDefault` return default when there are two matches?
> No. It returns default only when there are **zero** matches. With more than one it throws `InvalidOperationException`.

> [!question]- Which is cheaper, `First` or `Single`?
> `First` stops at the first match. `Single` has to look further to confirm there isn't a second one. In EF Core, `Single` fetches two rows to check.

> [!question]- How does `Distinct` decide what a duplicate is?
> By equality. Value types, strings, records and anonymous types compare by value. Normal classes compare by reference unless you provide an `IEqualityComparer<T>`, override `Equals`/`GetHashCode`, or use `DistinctBy`.

> [!question]- What is `DistinctBy`?
> A newer method that removes duplicates based on a key selector (`DistinctBy(e => e.Name)`), keeping the first item for each key. No comparer needed.

> [!question]- What does `GroupBy` return?
> A sequence of `IGrouping<TKey, TElement>`. Each group has a `Key` and is itself enumerable over the items with that key.

> [!question]- `Select` vs `SelectMany`?
> `Select` produces one output per input (nested collections stay nested). `SelectMany` flattens the inner collections into one sequence.

> [!question]- Is `Join` an inner or outer join? How do you do a left join?
> Inner join. For a left join use `GroupJoin` combined with `DefaultIfEmpty`.

> [!question]- What happens when you call `Max()` on an empty list of ints?
> It throws `InvalidOperationException`. `Min` and `Average` do the same. `Sum` returns `0`. For nullable types, `Max`/`Min`/`Average` return `null`.

> [!question]- How do you make `Max` safe on an empty sequence?
> Use `DefaultIfEmpty(0)` first, check `Any()`, or project to a nullable (`Select(n => (int?)n).Max()`), depending on what an empty result should mean.

> [!question]- `Max` vs `MaxBy`?
> `Max(selector)` returns the maximum **value** (e.g. the highest salary). `MaxBy(selector)` returns the **element** that has the maximum value (the employee with that salary).

### 5.3 Self-test (cover the answers)

- [ ] Fill the behavior table: `First`, `FirstOrDefault`, `Single`, `SingleOrDefault` on empty / one / many.
- [ ] Why might `Single` be better than `First` for lookup by ID?
- [ ] Why does `Distinct` work on anonymous types but not on a plain class?
- [ ] Name three ways to deduplicate a list of a custom class.
- [ ] Write a `GroupBy` that returns each department with its employee count.
- [ ] `Select` vs `SelectMany` with the managers example.
- [ ] Write the same join in query syntax and lambda syntax.
- [ ] Which aggregates throw on an empty `int` list, and which doesn't?
- [ ] Two ways to avoid the empty-sequence exception.

---

## 6. Quick Summary

```
ELEMENT PICKING   First (none=throw, many=first) | Single (none=throw, many=throw)
                  OrDefault versions: only "none" becomes default | ElementAt = by index
                  Rule: uniqueness expected -> Single | "first by ordering" -> OrderBy().First() | exists? -> Any()

DISTINCT          removes duplicates by equality | classes need comparer / Equals / record / DistinctBy
GROUPBY           sequence of groups (Key + items) | deferred, buffering | summarize with Select(g => ...)
SELECTMANY        flatten collections of collections into one sequence
JOIN              inner join by key | left join = GroupJoin + DefaultIfEmpty | EF: prefer navigation properties

AGGREGATES        Sum, Min, Max, Average (+ MaxBy/MinBy return the element)
EMPTY SEQUENCE    Sum = 0 | Max/Min/Average = THROW (non-nullable) | nullable types return null
SAFE EMPTY        DefaultIfEmpty(0) | Any() check | project to nullable | Sum overflow -> use long
```

---

## 7. Related Notes
- [[CSharp - LINQ]]
- [[CSharp - LINQ Core Operations (Select, Where, OrderBy)]]
- [[CSharp - Delegates and Lambda Expressions]]
- [[C# - Records]]
- [[C# - IEqualityComparer and GetHashCode]]
- [[C# - Entity Framework Core]]
