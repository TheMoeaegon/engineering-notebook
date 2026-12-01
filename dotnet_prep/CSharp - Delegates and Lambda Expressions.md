---
title: C# - Delegates and Lambda Expressions
tags: [csharp, delegates, lambda, func, action, interview, linq]
aliases: [delegate, lambda, lambda expression, Func Action Predicate, anonymous method]
created: 2026-12-01
status: reviewed
---

# C# - Delegates and Lambda Expressions

> [!abstract] One-line summary
> A **delegate** is a *type* that describes a method signature and can hold a reference to a method. A **lambda expression** is a *short way to write the method* you put inside that delegate. Lambda is the **value**, delegate is the **type** that holds it.

Related: [[CSharp - Ways to Define a Class]] | [[CSharp - Modifiers]] | [[CSharp - Static vs Instance]]

---

## 0. Mental Model

| Concept | Analogy | Role |
|---|---|---|
| **Delegate** | A **parking spot sized for a specific vehicle shape** (e.g. "takes int, returns int") | Defines the *shape* (signature) and holds a method reference |
| **Method** | A car that fits | The actual code |
| **Lambda** | A quick way to **build a car on the spot** | Short syntax to create the method inline |

Another way to see it:

| | Data world | Function world |
|---|---|---|
| **Type** | `int` | **delegate** (`Func<int,int>`) |
| **Value** | `5` | **lambda** (`x => x * 2`) |

> [!tip] Interview one-liner
> "A delegate is a type-safe reference to a method. A lambda is concise syntax for writing an anonymous method, and the compiler converts it into a delegate (or an expression tree)."

---

## 1. Delegates

### 1.1 What is a delegate?
A **type-safe function pointer**. It defines a **signature** (parameters + return type). Any method matching that signature can be assigned to it, then called through it.

```csharp
// 1. Declare the delegate TYPE (the signature)
public delegate int MathOperation(int a, int b);

// 2. Methods that match the signature
static int Add(int a, int b) => a + b;
static int Multiply(int a, int b) => a * b;

// 3. Create delegate instance and invoke
MathOperation op = Add;
Console.WriteLine(op(2, 3));       // 5

op = Multiply;                      // same variable, different behavior
Console.WriteLine(op(2, 3));       // 6
```

### 1.2 Key facts
- Delegates are **reference types** (derive from `System.MulticastDelegate`).
- **Type-safe:** the method's parameters and return type must match exactly (compiler checks it).
- Can point to **static** or **instance** methods.
- Allow you to **pass behavior as a parameter** (callbacks, strategies, event handlers).
- Delegate instances are **immutable**: `+=` creates a new combined delegate.

### 1.3 Why do we need delegates?
- Pass **behavior** (a method) into another method.
- **Callbacks:** "call me back when you finish".
- **Events:** publisher/subscriber (events are built on delegates).
- **Decoupling:** caller doesn't know *which* method will run.
- Power **LINQ** (`Where`, `Select`, `OrderBy` all take delegates).

```csharp
static void Process(int[] numbers, Func<int, bool> rule)
{
    foreach (var n in numbers)
        if (rule(n)) Console.WriteLine(n);   // behavior decided by the caller
}
```

### 1.3 Built-in generic delegates (use these instead of declaring your own)

| Delegate | Returns | Example | Meaning |
|---|---|---|---|
| `Action` / `Action<T1,...>` | `void` | `Action<string>` | Takes string, returns nothing |
| `Func<..., TResult>` | A value (**last type param is the return type**) | `Func<int,int,int>` | Takes two ints, returns int |
| `Predicate<T>` | `bool` | `Predicate<int>` | Takes int, returns bool (equivalent to `Func<T,bool>`) |

```csharp
Action<string> print = s => Console.WriteLine(s);
Func<int, int, int> add = (a, b) => a + b;
Predicate<int> isEven = n => n % 2 == 0;
```

> [!tip] Memory aid
> **Action** = does something (void). **Func** = gives something back (last type = result). **Predicate** = yes/no question.

### 1.4 Multicast delegates
One delegate can hold **multiple methods**. They run in order.

```csharp
Action notify = () => Console.WriteLine("Email sent");
notify += () => Console.WriteLine("SMS sent");
notify += () => Console.WriteLine("Push sent");

notify();     // runs all three, in order
notify -= ...; // remove a method (needs the same method reference)
```

> [!warning] Multicast gotchas
> - If a multicast delegate **returns a value**, only the **last** method's return value is kept.
> - If one method **throws**, the remaining ones don't run.
> - A `null` delegate throws on invoke. Use `handler?.Invoke(...)`.
> - Removing a lambda with `-=` often fails because each lambda creates a different instance. Keep a reference if you need to unsubscribe.

### 1.5 Delegates and events
An `event` is a delegate with **restricted access**: outside code can only `+=` / `-=`, but **cannot invoke or reassign** it. Only the owning class can raise it.

```csharp
public class Button
{
    public event Action Clicked;                 // event = protected delegate
    public void Click() => Clicked?.Invoke();    // only Button can raise it
}
```

---

## 2. Lambda Expressions

### 2.1 What is a lambda?
A **concise way to write an anonymous function** inline. Uses the `=>` operator ("goes to").

```
(parameters) => expression
(parameters) => { statements; }
```

### 2.2 Forms

```csharp
// Expression lambda: single expression, result is returned
Func<int, int> square = x => x * x;

// Statement lambda: block body with return
Func<int, int> squareSafe = x =>
{
    if (x < 0) throw new ArgumentException();
    return x * x;
};

// No parameters
Action hello = () => Console.WriteLine("Hello");

// Multiple parameters
Func<int, int, int> add = (a, b) => a + b;

// Explicit types (needed sometimes for clarity/overloads)
Func<int, int, int> add2 = (int a, int b) => a + b;
```

### 2.3 Where lambdas shine: LINQ

```csharp
var adults = users.Where(u => u.Age >= 18)
                  .OrderBy(u => u.Name)
                  .Select(u => u.Name);
```

`Where` takes a `Func<User,bool>`, so `u => u.Age >= 18` is turned into that delegate.

### 2.4 Closures (captured variables)
A lambda can **capture variables from the surrounding scope**.

```csharp
int factor = 10;
Func<int, int> multiply = x => x * factor;   // captures 'factor'

factor = 20;
Console.WriteLine(multiply(2));   // 40, not 20: it captured the VARIABLE, not the value at that time
```

> [!warning] Closure pitfalls
> - Lambdas capture **variables**, not values. Changing the variable later changes the result.
> - Classic bug: capturing a `for` loop variable in a lambda gives all lambdas the **same final value**. (`foreach` was fixed in C# 5, `for` still shares one variable. Copy to a local inside the loop.)
> - Captured variables live as long as the delegate does (can cause memory retention).
> - Use `static` lambdas (C# 9) to **forbid capture**: `static x => x * 2`.

---

## 3. The Relationship: Why Lambdas Use Delegates

### 3.1 Short answer
C# is **statically typed**: every expression needs a **type**. A bare piece of code like `x => x * 2` has no inherent "object type". To store it, pass it, or call it, it must be **converted into something typed**, and that something is a **delegate** (or an **expression tree**).

> [!quote] Relationship in one sentence
> A lambda expression has **no type by itself**; it is *converted* to a delegate type (or `Expression<TDelegate>`) that provides the type, the signature, and the ability to be invoked.

### 3.2 What the compiler does

```csharp
Func<int, int> f = x => x * 2;
```

Roughly becomes:

```csharp
// compiler generates a hidden method:
static int <Compiler_Generated>(int x) => x * 2;

// and creates a delegate pointing to it:
Func<int, int> f = new Func<int, int>(<Compiler_Generated>);
```

If the lambda captures variables, the compiler also generates a hidden **closure class** to hold them.

### 3.3 Evolution (same idea, shorter syntax)

```csharp
// 1) Named method + delegate (C# 1)
delegate bool Rule(int n);
static bool IsEven(int n) { return n % 2 == 0; }
Rule r1 = new Rule(IsEven);

// 2) Anonymous method (C# 2)
Rule r2 = delegate (int n) { return n % 2 == 0; };

// 3) Lambda (C# 3)
Rule r3 = n => n % 2 == 0;
```

All three produce the **same kind of delegate**. Lambda is just the shortest syntax.

### 3.4 Lambda can convert to two things

| Converts to | When | Used by |
|---|---|---|
| **Delegate** (`Func<>`, `Action<>`, custom) | Normal code execution | LINQ to Objects, callbacks, events |
| **Expression tree** (`Expression<Func<>>`) | Code treated as **data** (inspectable) | **EF Core / LINQ to SQL** translate it into SQL |

```csharp
Func<User, bool> asDelegate = u => u.Age > 18;                    // runs as code
Expression<Func<User, bool>> asTree = u => u.Age > 18;            // inspectable data structure
```

> [!info] Natural type (C# 10+)
> With explicit parameter types a lambda can have a "natural" type, so this compiles: `var f = (int x) => x * 2;` (inferred as `Func<int,int>`). Without a delegate target or inferable types, the lambda still can't stand alone. The core idea remains: a lambda is always backed by a delegate/expression tree type.

### 3.5 Relationship diagram

```mermaid
flowchart LR
    L["Lambda<br/>x => x * 2"] -->|compiler converts to| D["Delegate instance<br/>Func&lt;int,int&gt;"]
    L -.->|or converts to| E["Expression tree<br/>Expression&lt;Func&lt;int,int&gt;&gt;"]
    M["Named method"] -->|method group conversion| D
    A["Anonymous method<br/>delegate(int x){...}"] --> D
    D -->|invoke| R["Result"]
    E -->|EF Core translates| S["SQL"]
```

### 3.6 LINQ: Which One Does the Compiler Pick?

The lambda doesn't decide. The **LINQ method overload** decides, and that depends on the **static type of the source**.

| Source type | LINQ methods come from | Parameter type | Lambda becomes | Where it runs |
|---|---|---|---|---|
| `IEnumerable<T>` (`List<T>`, arrays, dictionaries) | `Enumerable` (LINQ to Objects) | `Func<T, bool>` | **Delegate** (compiled IL) | **In memory**, .NET runs it on each item |
| `IQueryable<T>` (EF Core `DbSet<T>`) | `Queryable` | `Expression<Func<T, bool>>` | **Expression tree** (data) | **Provider translates it** (e.g. to SQL) |

```csharp
List<User> list = GetUsers();
list.Where(u => u.Age > 18);      // Enumerable.Where(Func<User,bool>)  -> delegate, runs in memory

db.Users.Where(u => u.Age > 18);  // Queryable.Where(Expression<Func<User,bool>>) -> tree -> SQL: WHERE Age > 18
```

**What the tree actually holds** for `u => u.Age > 18` (objects describing the code, not runnable code):

```
Lambda
 ├─ Parameter: u
 └─ Body: GreaterThan
           ├─ MemberAccess: u.Age
           └─ Constant: 18
```

At runtime the provider (EF Core) walks this tree and builds the SQL.

> [!warning] The classic trap: switching from SQL to memory too early
> ```csharp
> db.Users.ToList().Where(u => u.Age > 18);   // loads ALL rows, then filters in memory (delegate)
> db.Users.Where(u => u.Age > 18).ToList();   // filter runs in the database (expression tree)
> ```
> `ToList()`, `AsEnumerable()` and similar calls turn the source into `IEnumerable<T>`, so everything after them uses delegates.

> [!info] Limits of expression trees
> - Only **expression lambdas** convert to expression trees. **Statement lambdas** (`{ ... }` blocks) do not.
> - The provider can only translate what it understands. Calling your own arbitrary C# method inside a query may fail to translate to SQL.

---

## 4. Differences: Delegate vs Lambda

| Aspect | Delegate | Lambda expression |
|---|---|---|
| **What it is** | A **type** (reference to a method with a signature) | A **syntax** for writing an anonymous function |
| **Role** | Container / contract | Implementation / value |
| **Declared with** | `delegate` keyword or `Func`/`Action` | `=>` operator |
| **Has its own type?** | Yes | No, it converts to a delegate or expression tree |
| **Can exist without the other?** | Yes (assign a named method) | **No**, needs a delegate/expression tree target |
| **Named?** | Delegate type has a name | Anonymous (no method name) |
| **Can be multicast** | Yes (`+=`) | Lambda itself is a single function; the delegate holding it can be multicast |
| **Can capture local variables** | Only if it points to such a closure | Yes (closures) |
| **Can become an expression tree** | No | **Yes** (`Expression<T>`) |
| **Verbosity** | More verbose (declare, name, assign) | Very concise |
| **Typical use** | Define callbacks, events, strategies | Pass inline logic to LINQ, callbacks, events |

### Quick example showing both together

```csharp
public delegate int Operation(int a, int b);    // DELEGATE: defines the shape

Operation add = (a, b) => a + b;                // LAMBDA: provides the code
Operation mul = (a, b) => a * b;

Console.WriteLine(add(2, 3));    // 5
Console.WriteLine(mul(2, 3));    // 6
```

---

## 5. When to Use What

| Situation | Use |
|---|---|
| Quick inline logic (LINQ filter, sort, small callback) | **Lambda** with `Func`/`Action` |
| Logic is long, reused, or needs a name/tests | **Named method** + method group (`Where(IsAdult)`) |
| Need a clearly named signature as part of your API | **Custom delegate type** |
| Notification pattern (publisher/subscriber) | **Event** (delegate-based) |
| Need to translate to SQL / inspect code | **`Expression<Func<>>`** |

> [!tip] Rule of thumb
> Prefer built-in `Func` / `Action` / `Predicate`. Declare a custom delegate only when a descriptive name makes the API clearer (e.g. `delegate void ProgressHandler(int percent)`).

---

## 6. Pitfalls

> [!warning] Watch out
> - **Null delegate invoke** throws `NullReferenceException`. Use `?.Invoke()`.
> - **Closures capture variables**, not values (loop variable bug).
> - **Unsubscribing lambdas** from events is awkward because each lambda is a new instance. Keep a named reference.
> - **Multicast with return values:** only the last result is returned.
> - **`Func` vs `Expression<Func>`** matters with EF Core: a plain `Func` forces the filter to run in memory after loading all rows. `Expression<Func>` lets the database do it.
> - **Overuse of long lambdas** hurts readability. Extract a named method.
> - **Exceptions in multicast** stop the remaining handlers.

---

## 7. Interview Section

### 7.1 Main question: "What is a delegate? What is a lambda? How are they related?"

> [!quote] Say this (45-60 sec answer)
> "A **delegate** is a type-safe reference to a method. It defines a signature, meaning the parameters and return type, and any method matching that signature can be assigned to it and invoked through it. They're used for callbacks, events, and passing behavior as a parameter. In practice we use the built-in ones: `Action` for void, `Func` for returning a value, and `Predicate` for boolean checks.
>
> A **lambda expression** is a concise syntax for writing an anonymous function, using the `=>` operator, like `x => x * 2`.
>
> The relationship: a lambda is target-typed, so it has no *ordinary* type of its own. C# is statically typed, so the compiler **converts the lambda into a delegate instance** (compiled code), or into an **expression tree** when the target is `Expression<Func<>>` (code as data, which a provider like EF Core translates into SQL). So the **delegate or expression tree is the typed container**, and the lambda is just a **short way to write the method** that goes into it. One C# 10 nuance: with explicit parameter types a lambda can have a *natural type*, so `var add = (int a, int b) => a + b;` is inferred as `Func<int,int,int>` without declaring a target."

### 7.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- Is a lambda a delegate?
> Not exactly. A lambda is an expression that is *converted to* a delegate instance (or an expression tree). The delegate is the actual object.

> [!question]- Can you use a delegate without a lambda?
> Yes. Assign a named method (`MathOperation op = Add;`) or use an anonymous method. Lambda is just the most concise way.

> [!question]- Can you use a lambda without a delegate?
> No. A lambda always needs a delegate type or expression tree type to give it meaning.

> [!question]- Difference between `Func`, `Action`, and `Predicate`?
> `Action` returns void, `Func` returns a value (last generic parameter), `Predicate<T>` returns bool and takes one parameter.

> [!question]- What is a multicast delegate?
> A delegate holding multiple methods in an invocation list, invoked in order with `+=`/`-=`. With return values, only the last result is kept.

> [!question]- Delegate vs event?
> An event wraps a delegate and restricts access: external code can only subscribe/unsubscribe, not invoke or overwrite it.

> [!question]- What is a closure?
> A lambda (or anonymous method) that captures variables from its enclosing scope. The compiler generates a class to hold the captured variables.

> [!question]- Anonymous method vs lambda?
> Both create delegates from inline code. Lambda (C# 3) is shorter, supports type inference, and can also become an expression tree. Anonymous methods use the `delegate` keyword and can't be expression trees.

> [!question]- `Func<T,bool>` vs `Expression<Func<T,bool>>`?
> The first is compiled code that runs in memory. The second is a data structure describing the code, which providers like EF Core translate to SQL.

> [!question]- In LINQ, how does the compiler decide between a delegate and an expression tree?
> By the overload it picks, which depends on the source type. `IEnumerable<T>` uses `Enumerable` methods that take `Func<>`, so the lambda becomes a delegate and runs in memory. `IQueryable<T>` uses `Queryable` methods that take `Expression<Func<>>`, so the lambda becomes an expression tree that the provider (like EF Core) translates to SQL.

> [!question]- Why is `db.Users.ToList().Where(...)` bad?
> `ToList()` loads every row into memory and turns the source into `IEnumerable<T>`, so `Where` runs as a delegate in memory instead of being translated to SQL.

> [!question]- Delegate vs interface for callbacks?
> A delegate suits a single-method contract and works with lambdas inline. An interface suits a contract with multiple related methods or when you need richer state and identity.

> [!question]- What is a method group conversion?
> Assigning a method name directly to a delegate, e.g. `numbers.Where(IsEven)` instead of `numbers.Where(n => IsEven(n))`.

### 7.3 Self-test (cover the answers)

- [ ] Define delegate in one sentence. Define lambda in one sentence.
- [ ] Why can't a lambda exist without a delegate (or expression tree)?
- [ ] Write a `Func` that adds two ints, and an `Action` that prints a string.
- [ ] What happens if a multicast delegate returns an int?
- [ ] How is an event different from a delegate field?
- [ ] What is the closure bug with `for` loops?
- [ ] Why does `Expression<Func<>>` matter in EF Core?
- [ ] Which source type (`IEnumerable<T>` or `IQueryable<T>`) gives a delegate, and which gives an expression tree? Why?
- [ ] Why is `db.Users.ToList().Where(...)` slower than `db.Users.Where(...).ToList()`?
- [ ] Show the evolution: named method → anonymous method → lambda.

---

## 8. Quick Summary

```
DELEGATE     TYPE that references a method with a given signature (type-safe function pointer)
LAMBDA       SYNTAX for an anonymous function: (params) => expr   -> converted to delegate / expression tree
RELATION     Delegate = type/container, Lambda = value/implementation

BUILT-IN     Action = void | Func<..., TResult> = returns | Predicate<T> = bool
MULTICAST    += / -= | invoked in order | only last return value kept | use ?.Invoke()
EVENT        delegate with restricted access (subscribe only from outside)
CLOSURE      lambda captures VARIABLES (not values) from outer scope
EXPR TREE    Expression<Func<>> = code as data (EF Core -> SQL)
```

---

## 9. Related Notes
- [[CSharp - Static vs Instance]]
- [[CSharp - Modifiers]]
- [[C# - Events]]
- [[C# - LINQ]]
- [[C# - Expression Trees]]
- [[C# - Closures]]
