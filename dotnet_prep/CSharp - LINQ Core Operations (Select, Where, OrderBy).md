---
title: C# - LINQ Core Operations (Select, Where, OfType, OrderBy)
tags: [csharp, linq, select, where, orderby, anonymous-types, projection, interview]
aliases: [Select, Where, OrderBy, ThenBy, OfType, projection, anonymous types, IOrderedEnumerable]
created: 2026-12-01
status: reviewed
---

# C# - LINQ Core Operations (Select, Where, OfType, OrderBy)

> [!abstract] One-line summary
> The everyday LINQ operators: **`Select`** reshapes data (projection), **`Where`** filters it, **`OfType<T>`** filters by type, and **`OrderBy` / `ThenBy`** sort it. They chain together into a lazy pipeline.

Related: [[CSharp - LINQ]] | [[CSharp - Delegates and Lambda Expressions]]

> [!info] How to read this note
> Each numbered section keeps the core explanation first. Boxes labelled **Remember** or **Add-on** are extra points that help with understanding and interviews.

---

## 0. Quick Map

| Operator | Job | Returns | Execution |
|---|---|---|---|
| `Select` | Transform / reshape each item (projection) | `IEnumerable<TResult>` | Deferred, streaming |
| `Where` | Keep only items matching a condition | `IEnumerable<TSource>` | Deferred, streaming |
| `OfType<T>` | Keep only items of a given type | `IEnumerable<T>` | Deferred, streaming |
| `OrderBy` / `OrderByDescending` | Sort by a key | `IOrderedEnumerable<TSource>` | Deferred, buffering |
| `ThenBy` / `ThenByDescending` | Secondary sort | `IOrderedEnumerable<TSource>` | Deferred, buffering |

> [!tip] Memory aid
> **Select = shape, Where = filter, OrderBy = sort, OfType = type filter.**

---

## 1. Projection, Anonymous Types, and `Select`

The first LINQ method to dive into is `Select`.

- `Select` is used to **transform one type into another**, essentially making something out of something else.
- It is used by LINQ for **projection**, where you can change the **shape** of the data you're working with.

### 1.1 What Does `Select` Do?

- It takes each element in a collection, calls the **transformer function**, and returns the resulting elements.
- Common transformations include **constructing new objects**, **modifying data**, or **projecting specific properties**.

### 1.2 Example

Say you have a collection of `Employee` objects, and you want to project their `Name` and `Salary` properties into a new type:

```csharp
var employeeData = employees.Select(e => new { 
  e.Name, 
  e.Salary
});
```

Wait, what is that thing? We're using `new` without a type? They're known as **anonymous types**, and they're supremely useful.

> [!note] Add-on: property names are inferred
> In `new { e.Name, e.Salary }`, the compiler names the properties `Name` and `Salary` from the expressions. You can also name them yourself: `new { EmployeeName = e.Name, e.Salary }`.

### 1.3 Anonymous Types

Anonymous types are types that have **no defined class**.

They are types that are created dynamically, allowing you to group multiple properties together **without declaring an explicit type** for the data.

Anonymous types have a few unique features:

- The properties of anonymous types are **read-only**.
- Anonymous types automatically implement `Equals` and `GetHashCode` based on their **structural properties**, meaning two anonymous objects with the same values are considered equal. (Exactly like records in fact. You could say that anonymous types were the original record types in C#.)

```csharp
var employee1 = new { Name = "John", Salary = 120000 };
var employee2 = new { Name = "John", Salary = 120000 };

Console.WriteLine(employee1.Equals(employee2));  // Output: True
```

> [!warning] Add-on: `Equals` is structural, `==` is not
> `Equals` compares the values. The `==` operator is **not** overloaded for anonymous types, so it compares **references** and would give `False` for the two objects above. Anonymous types are also **reference types** (compiler-generated classes), and they exist only in the scope where you create them (you need `var` to hold them).

### 1.4 Why is this useful? Why not just use the original type as is?

If you have a complex type with lots of nested data, you can project a new type to **"flatten"** the data:

```csharp
var employeeData = employees.Select(e => new { 
  ManagerName = e.Manager.Name,
  e.Salary,
  DepartmentName = e.Department.Name
});
```

You might need a **completely different object** from your first type:

```csharp
var employeeData = employees.Select(e => new EmployeeInfo(e));
```

Spoiler alert: later, when we use LINQ to query databases, we can **improve performance by projecting a new type that has fewer columns**.

> [!info] Add-on: why fewer columns is faster
> With EF Core (`IQueryable<T>`), `Select(e => new { e.Name, e.Salary })` is translated into SQL that selects **only those two columns** instead of the whole row. Less data over the wire, less memory. See section 3.6 in [[CSharp - Delegates and Lambda Expressions]] for why that works (expression trees).

### 1.5 When to Use Anonymous Types

- Use them when you need a **quick data projection** without creating new classes.
- Typically used in **temporary situations** like LINQ queries where the projected result is **not intended to last beyond its immediate use**.

> [!tip] Add-on: when NOT to use them
> If the result must be **returned from a method, passed around, or exposed in an API**, use a named type instead: a `record` (`Select(e => new EmployeeInfo(e.Name, e.Salary))`), a class, or a DTO. Anonymous types have no name you can write in a method signature.

### 1.6 Browse Source Code

You can browse the source code of LINQ to see how `Select` is implemented. LINQ methods, including `Select`, are built on top of **extension methods** and leverage `IEnumerable`. Here's a simplified version of how `Select` might look:

```csharp
public static IEnumerable<TResult> Select<TSource, TResult>(
    this IEnumerable<TSource> source, 
    Func<TSource, TResult> selector)
{
    foreach (TSource element in source)
    {
        yield return selector(element);
    }
}
```

> [!info] Remember: reading the signature
> - `this IEnumerable<TSource> source` → extension method on any sequence
> - `Func<TSource, TResult> selector` → the lambda you pass (takes a `TSource`, returns a `TResult`)
> - `yield return` → produces one result at a time, so it is **lazy**
>
> Input type (`TSource`) and output type (`TResult`) can be **different**. That is what makes `Select` a transformer.

### 1.7 Things to Avoid

**Avoid using `Select` as a kind of `foreach` loop.** Although it may seem tempting, `Select` is not a substitute for `foreach`. `Select` should be used for **projection** (i.e., transforming data), **not for performing actions or side effects**.

```csharp
//Incorrect Usage
employees.Select(e => Console.WriteLine(e.Name));  //🤢
```

This misuses `Select` as if it were `foreach`. If you need to iterate over a collection to perform an action, use `foreach` instead.

Another common mistake is using `Select` to **modify the objects** that are being iterated over. `Select` should be used to transform and project **new** objects, not mutate existing ones.

```csharp
//Incorrect Usage
employees.Select(e => e.Salary += 5000);  //🤢
```

This example tries to modify each employee's salary, which is not the intended purpose of `Select`. If you need to mutate objects, handle that logic elsewhere.

> [!warning] Add-on: why these are even worse than they look
> - **They're lazy.** `Select` returns a pipeline and nothing runs until you enumerate it. As written, neither line does anything on its own (and the first one doesn't even compile, because `Console.WriteLine` returns `void`, so the compiler can't infer `TResult`).
> - **Mutation repeats.** If you did enumerate the second one, the salary would increase **every time the query is enumerated**.
> - **Correct versions:**
>
> ```csharp
> foreach (var e in employees)
>     Console.WriteLine(e.Name);              // actions/side effects: foreach
>
> foreach (var e in employees)
>     e.Salary += 5000;                       // mutation: foreach
>
> var raised = employees.Select(e => new { e.Name, NewSalary = e.Salary + 5000 });  // projection: new shape, original untouched
> ```

> [!note] Add-on: `Select` with the index
> There is an overload that also gives you the item's position: `names.Select((name, index) => $"{index + 1}. {name}")`. `Where` has the same overload.

---

## 2. Filtering Down Objects with `Where`

The `Where` method is one of the **most commonly used** LINQ methods in .NET for filtering collections.

- It allows you to filter objects based on a **condition or set of conditions**.
- `Where` takes a **predicate**, which is a function that returns `true` or `false` based on whether the object should be included in the result set.

### 2.1 Source Code and `Func<T, bool>` Predicate

The `Where` method internally uses a `Func<T, bool>` predicate to determine which elements should be included in the returned sequence. Here's an example of how `Where` might look in source code:

```csharp
public static IEnumerable<TSource> Where<TSource>(
    this IEnumerable<TSource> source, 
    Func<TSource, bool> predicate)
{
    foreach (TSource element in source)
    {
        if (predicate(element))
        {
            yield return element;
        }
    }
}
```

The `Func<T, bool>` predicate in this case represents a function that takes a parameter of type `T` (the type of the object being filtered) and returns a `bool` indicating whether the object meets the condition.

### 2.2 Example

```csharp
var highEarners = employees.Where(e => e.Salary > 100000);
```

> [!info] Remember: `Select` vs `Where` in one look
> | | `Select` | `Where` |
> |---|---|---|
> | Lambda type | `Func<TSource, TResult>` (returns anything) | `Func<TSource, bool>` (returns true/false) |
> | Output items | **New/different** items (transformed) | **Same** items (just fewer) |
> | Output count | Same as input | Same or fewer |
> | Changes the type? | Can | Never |

> [!note] Add-on: it's a simplified version
> The code above shows the idea. The real .NET implementation also checks for `null` arguments **immediately** (not lazily) and has optimized paths for arrays and lists, but the behavior is the same: filter lazily, one item at a time.

---

## 3. Chaining `Where` and `Select`

In LINQ, you can **chain methods together** to perform multiple operations in sequence. This is particularly useful when combining `Where` and `Select` to both **filter and transform** data.

### 3.1 Example: Filtering and Projecting Data

```csharp
var highEarnerNames = employees
    .Where(e => e.Salary > 100000)
    .Select(e => e.Name);
```

Here's what happens:

- `Where` filters the collection based on salary.
- `Select` then projects the result into a new collection that only contains the employees' names.

### 3.2 Example: Multiple Filters with `Where`

```csharp
var seniorHighEarners = employees
    .Where(e => e.Salary > 100000)
    .Where(e => e.YearsOfExperience > 10);
```

> [!note] Add-on: multiple `Where` = AND
> Two chained `Where` calls behave like one `Where` with `&&`. Chaining keeps each rule on its own line, which is easier to read and to add or remove.

### 3.3 How the pipeline flows

```mermaid
flowchart LR
    S["employees"] --> W["Where<br/>Salary over 100000"]
    W --> L["Select<br/>Name"]
    L --> R["foreach / ToList<br/>pulls items through"]
```

> [!tip] Add-on: order matters
> Put **`Where` before `Select`** (and before sorting) so later steps process **fewer items**. Filter first, then transform or sort. Also remember the whole chain is **lazy**: nothing runs until you enumerate it (see [[CSharp - LINQ]], section 3).

---

## 4. `OfType<T>`: Filtering by Type

- If you have an `IEnumerable` and you want to select objects of a **specific type**, you can use the `OfType` method. This is useful when working with collections that contain **mixed types**, such as collections of `object`.

### 4.1 Example: Filtering by Type with `OfType<T>`

```csharp
var mixedObjects = new[] {
    new Employee(),
    new Location(),
    new Vendor()    
}
var employees = mixedObjects.OfType<Employee>();
```

- `OfType<T>` filters the collection, returning **only elements of the specified type `T`**.
- It's particularly handy when working with **non-generic collections** like `ArrayList` or collections where multiple types are present.

> [!warning] Add-on: compile fix for the example above
> `new[] { new Employee(), new Location(), new Vendor() }` only compiles if those classes share a common base type the compiler can infer, and the statement needs a `;`. For a mixed bag, declare the array as `object[]`:
>
> ```csharp
> var mixedObjects = new object[] { new Employee(), new Location(), new Vendor() };
> var employees = mixedObjects.OfType<Employee>();
> ```

### 4.2 `OfType<T>` vs `Cast<T>`

| | `OfType<T>` | `Cast<T>` |
|---|---|---|
| Items of the wrong type | **Skipped** (filtered out) | **Throws** `InvalidCastException` |
| Use when | Mixed types, you want only some | You are sure everything is that type |
| Works on non-generic `IEnumerable` | Yes | Yes |

> [!info] Add-on: details
> - `OfType<T>` also keeps items of **derived types** (and **skips `null`**).
> - Non-generic collections (like `ArrayList`) have no LINQ methods by default. `OfType<T>()` or `Cast<T>()` converts them to `IEnumerable<T>` so you can use `Where`, `Select`, etc.

---

## 5. Ordering with `OrderBy` and `OrderByDescending`

In LINQ, the `OrderBy` and `OrderByDescending` methods are used to **sort collections** in ascending or descending order. These methods allow you to sort elements based on a **key** or a set of keys.

Sorting is often a critical operation when working with collections of data that need to be presented in a specific order.

### 5.1 `OrderBy`

The `OrderBy` method sorts a collection in **ascending** order based on a specified key.

**Example:** you have a collection of `Employee` objects, and you want to sort them by their `Salary` in ascending order:

```csharp
var sortedEmployees = employees.OrderBy(e => e.Salary);
```

**How it works**
- `OrderBy` requires a **key selector**, a function that extracts the key by which the elements are sorted.
- It returns an `IOrderedEnumerable<T>`, which represents a sequence that has been sorted and allows for further ordering.

**Key Points**
- `OrderBy` sorts elements in ascending order.
- It returns an `IOrderedEnumerable<T>`, which can be further refined with additional sorting methods like `ThenBy`.

### 5.2 `OrderByDescending`

The `OrderByDescending` method is similar to `OrderBy`, except it sorts elements in **descending** order.

```csharp
var sortedEmployeesDescending = employees.OrderByDescending(e => e.Salary);
```

**How it works**
- Just like `OrderBy`, `OrderByDescending` takes a key selector and sorts elements based on that key.
- It returns an `IOrderedEnumerable<T>`, which allows for further sorting or additional operations.

### 5.3 `ThenBy` for Secondary Sorting

After applying `OrderBy` or `OrderByDescending`, you can use the `ThenBy` method to specify a **secondary sort key**. This is useful when you need to sort by more than one property.

**Example: Secondary Sorting with `ThenBy`**

```csharp
var sortedEmployees = employees
    .OrderBy(e => e.Salary)
    .ThenBy(e => e.Name);
```

**How it works**
- The collection is first sorted by `Salary` in ascending order.
- For employees with the same `Salary`, the `ThenBy` method sorts them by `Name` in ascending order.

```csharp
var sortedEmployees = employees
    .OrderBy(e => e.Salary)
    .ThenByDescending(e => e.Name);
```

Here, the employees are still sorted by `Salary` in ascending order, but for employees with the same `Salary`, they are sorted by `Name` in **descending** order.

> [!warning] Add-on: the classic sorting bug
> Do **not** chain two `OrderBy` calls to sort by two keys. The second `OrderBy` **replaces** the first sort instead of refining it.
>
> ```csharp
> employees.OrderBy(e => e.Salary).OrderBy(e => e.Name);    // sorted by Name only
> employees.OrderBy(e => e.Salary).ThenBy(e => e.Name);     // Salary, then Name
> ```
>
> `ThenBy` only exists on `IOrderedEnumerable<T>`, which is why you can't start a chain with it.

### 5.4 `IOrderedEnumerable<T>`

Both `OrderBy` and `OrderByDescending` return an `IOrderedEnumerable<T>`, which is different from a regular `IEnumerable<T>` because it **maintains the order of elements**.

- `IOrderedEnumerable<T>` allows you to chain additional ordering operations like `ThenBy` or `ThenByDescending`.
- It is a specialized type that keeps track of the sorting rules applied to the sequence.

```csharp
IOrderedEnumerable<Employee> sortedEmployees = employees.OrderBy(e => e.Salary);
```

It's a tiny callout, not really too consequential, but you'll see examples of this as you go through LINQ methods: sometimes they return `IEnumerable<T>` and sometimes they return other things more specialized for their task.

> [!info] Add-on: more sorting facts
> - **Stable sort:** items with equal keys keep their original relative order.
> - **Buffering:** `OrderBy` is deferred, but it must read **all** the input before it can return the first item (unlike `Where`/`Select`, which stream).
> - **Strings:** you can pass a comparer, e.g. `OrderBy(e => e.Name, StringComparer.OrdinalIgnoreCase)`.
> - **`null` keys** sort before non-null keys.
> - **EF Core:** the same idea appears as `IOrderedQueryable<T>`.

---

## 6. Pitfalls Summary

> [!warning] Watch out
> - **`Select` is not `foreach`.** Don't use it for side effects (printing, saving) or for mutating objects.
> - **Lazy means nothing happens yet.** A `Select`/`Where`/`OrderBy` line alone does no work until enumerated.
> - **Anonymous types** are read-only, local in scope, and `==` compares references. Use a record or DTO when the result must leave the method.
> - **Order of operations:** filter (`Where`) before you project or sort to process fewer items.
> - **Two `OrderBy` calls** don't combine. Use `OrderBy` then `ThenBy`.
> - **`OfType` skips, `Cast` throws.** Pick based on whether wrong types are expected.
> - **Don't assume return types.** `OrderBy` returns `IOrderedEnumerable<T>`, not a plain `IEnumerable<T>`.

---

## 7. Interview Section

### 7.1 Main question: "Explain Select, Where and OrderBy. How do you chain them?"

> [!quote] Say this (45-60 sec answer)
> "These are the core LINQ operators and they're all extension methods on `IEnumerable<T>` that take lambdas. **`Select`** is for projection: it transforms each element into something else, like a different type or a new shape, often using an anonymous type or a DTO. **`Where`** takes a predicate, a `Func<T, bool>`, and keeps only the elements that match. **`OrderBy`** sorts by a key selector and returns an `IOrderedEnumerable<T>`, which lets me add secondary sorting with `ThenBy`.
>
> They chain into a pipeline, for example `Where` then `Select` to filter and then project. They're lazy, so nothing runs until I iterate or call something like `ToList()`. I filter first so later steps handle fewer items. And `Select` is for transforming data, not for side effects, so for those I'd use `foreach`."

### 7.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is projection?
> Changing the shape of the data: turning each element into a different type or a subset of its properties. In LINQ, `Select` does it.

> [!question]- What is an anonymous type and when would you use it?
> A compiler-generated, nameless, read-only type created with `new { ... }`. Use it for quick, temporary projections inside a method, mostly in LINQ queries. If the data must be returned or shared, use a named type such as a record.

> [!question]- Anonymous type equality?
> `Equals` and `GetHashCode` are based on property values, so two with the same values are equal. The `==` operator isn't overloaded, so it compares references.

> [!question]- Why is projecting fewer columns useful with databases?
> With `IQueryable<T>` (EF Core), `Select` is translated into SQL that fetches only the projected columns, which reduces data transfer and memory.

> [!question]- Can you use `Select` instead of `foreach`?
> No. `Select` is for projection. It is lazy, so a side-effect lambda wouldn't even run until enumerated, and it would repeat on every enumeration. Use `foreach` for actions and mutation.

> [!question]- What does `Where` take as a parameter?
> A predicate: `Func<TSource, bool>`. It returns `true` for elements that should be included.

> [!question]- Difference between `Select` and `Where`?
> `Where` filters (same items, fewer of them, returns the same type). `Select` transforms (can change each item's type and shape, same count).

> [!question]- What does `OfType<T>` do, and how is it different from `Cast<T>`?
> `OfType<T>` returns only the elements that are of type `T` and skips the others. `Cast<T>` tries to convert every element and throws `InvalidCastException` if one fails.

> [!question]- What does `OrderBy` return and why does it matter?
> An `IOrderedEnumerable<T>`. It remembers the sort rules, which is what allows `ThenBy` and `ThenByDescending` to add secondary sorting.

> [!question]- How do you sort by two properties?
> `OrderBy(first).ThenBy(second)`. Calling `OrderBy` twice would discard the first sort.

> [!question]- Is `OrderBy` stable?
> Yes. Items with equal keys keep their original relative order.

> [!question]- Does `OrderBy` stream like `Where`?
> No. It is deferred, but it has to read the whole input before it can return the first sorted item (buffering).

> [!question]- Why filter before projecting or sorting?
> Fewer elements flow through the later steps, so less work is done. Example: `Where` first, then `OrderBy`, then `Select`.

### 7.3 Self-test (cover the answers)

- [ ] Explain projection and write a `Select` that flattens `e.Manager.Name` and `e.Department.Name`.
- [ ] Three facts about anonymous types.
- [ ] Why is `employees.Select(e => Console.WriteLine(e.Name))` wrong?
- [ ] What is the type of the lambda `Where` takes?
- [ ] Write a pipeline that filters high earners and returns only names.
- [ ] `OfType<T>` vs `Cast<T>`.
- [ ] Sort employees by `Salary` ascending, then `Name` descending.
- [ ] What happens with `OrderBy(...).OrderBy(...)`?
- [ ] What does `IOrderedEnumerable<T>` give you that `IEnumerable<T>` doesn't?

---

## 8. Quick Summary

```
SELECT        projection: transform/reshape each item | Func<TSource, TResult> | lazy | not a foreach
ANONYMOUS     new { e.Name, e.Salary } | nameless, read-only, structural Equals | local use only
WHERE         filter with predicate Func<TSource, bool> | same items, fewer | lazy
CHAIN         Where -> Select (filter first, then transform) | multiple Where = AND
OFTYPE        keep only items of type T (skips others) | Cast throws instead
ORDERBY       sort by key selector | returns IOrderedEnumerable | stable | buffers input
THENBY        secondary sort (only after OrderBy/OrderByDescending)
REMEMBER      all lazy until enumerated | return types differ: IEnumerable vs IOrderedEnumerable
```

---

## 9. Related Notes
- [[CSharp - LINQ]]
- [[CSharp - Delegates and Lambda Expressions]]
- [[CSharp - Static vs Instance]]
- [[C# - Records]]
- [[C# - Iterators and yield]]
