---
title: C# - Static vs Instance (Static Class, Static Method, Normal Class)
tags: [csharp, oop, interview, static, instance, design]
aliases: [static class, static method, instance method, static vs non-static, when to use static]
created: 2026-12-01
status: reviewed
---

# C# - Static vs Instance

> [!abstract] One-line summary
> **Static** = belongs to the **type itself**. **Instance** = belongs to **one created object**. Choose based on one question: *does this behavior need an object's state?*

Related: [[CSharp - Ways to Define a Class]] | [[CSharp - Modifiers]]

---

## 0. Mental Model

| Term | Belongs to | Accessed via | Needs `new`? |
|---|---|---|---|
| **Instance member** | One object | `object.Member` | Yes |
| **Static member** | The type | `TypeName.Member` | No |
| **Static class** | Nobody (just a container of static members) | `TypeName.Member` | **Cannot** use `new` |
| **Normal class** | Blueprint for objects (can hold both static + instance members) | Both ways | Yes (for instance use) |

> [!tip] The one-question test
> "Does this method need the **current object's data**?"
> - **Yes** → instance method
> - **No** → static method may fit
> - **Whole class has no per-object state, only shared operations** → static class may fit

---

## 1. Static Class

A class that **cannot be instantiated**. Members are called directly through the class name.

```csharp
public static class MathHelper
{
    public static int Add(int a, int b) => a + b;
}

int result = MathHelper.Add(10, 20);        // OK
MathHelper helper = new MathHelper();        // Compile error
```

### Rules
- Cannot be instantiated (`new` not allowed).
- Cannot contain **instance** members (instance fields, methods, instance constructors).
- Cannot be inherited, and cannot be used as a base class.
- Can contain static members, `const` fields, nested types, and a **static constructor**.
- Required for **extension methods**.
- Compiled as `abstract sealed` under the hood (that's why it can't be created or inherited).
- Derives only from `object`, and **cannot implement interfaces**.

### Typical uses (utilities)
Formatting, converting, validating simple input, math, generating identifiers.

```csharp
public static class StringHelper
{
    public static bool IsEmpty(string value) => string.IsNullOrEmpty(value);
    public static string ToUpperCase(string value) => value.ToUpper();
}
```

Real examples from .NET: `Math`, `Console`, `Path`, `File`, `Convert`.

---

## 2. Normal Class and Object State

A normal class is a **blueprint**. Each object keeps its own data, called **object state**.

```csharp
public class BankAccount
{
    public string Owner { get; set; }
    public decimal Balance { get; set; }

    public void Deposit(decimal amount) => Balance += amount;
}

var account1 = new BankAccount { Owner = "John",  Balance = 1000 };
var account2 = new BankAccount { Owner = "David", Balance = 5000 };

account1.Deposit(500);
// account1.Balance = 1500
// account2.Balance = 5000   (unchanged: separate state)
```

> [!info] Object state
> The data an individual object holds at a particular moment. Changing one object's state does not affect another's.

---

## 3. "Doesn't Need Object State": What It Means

```csharp
public static class Calculator
{
    public static int Add(int a, int b) => a + b;
}
```

- Takes inputs, returns a result.
- Remembers nothing between calls.
- Has no identity (no "my calculator vs your calculator").

This is a strong **static** candidate. Compare with `BankAccount.Deposit`, which **needs** `Balance` (state), so it must be an instance method.

---

## 4. Choosing: Static Class vs Normal Class

```mermaid
flowchart TD
    A[New class needed] --> B{Do I need multiple objects<br/>with their own data?}
    B -- Yes --> C[Normal class]
    B -- No --> D{Does it need dependencies,<br/>config, or replaceable<br/>implementations?}
    D -- Yes --> E[Normal class<br/>instance service + interface + DI]
    D -- No --> F[Static class<br/>pure utility]
```

| Use a **static class** when | Use a **normal class** when |
|---|---|
| It's a group of related operations | It represents something with identity (User, Order, BankAccount) |
| No per-object state | Objects hold their own data |
| No dependencies/config | Needs dependencies (logger, DB, SMTP) |
| Won't need mocking/swapping | Must be mockable, replaceable, or injected |
| Example: `Math`, `StringHelper` | Example: `BankAccount`, `EmailService` |

### Why not make every service static? (important)

```csharp
public class EmailService : IEmailService
{
    public void SendEmail(string recipient) { /* ... */ }
}
```

A real email service may need SMTP settings, credentials, logging, different providers, and a **mock for testing**. A static class:
- **cannot implement an interface**
- **cannot be injected** through dependency injection as an ordinary instance
- is hard to mock in unit tests

> [!warning] Not a rule
> "No properties" does **not** automatically mean "make it static". Absence of object state is a reason to *consider* a static class, not a requirement.

---

## 5. Choosing: Static Method vs Instance Method (inside a normal class)

A normal class can mix both.

```csharp
class Temperature
{
    public double Celsius { get; }

    public Temperature(double celsius) => Celsius = celsius;

    // Instance: uses THIS object's Celsius
    public double ToFahrenheit() => Celsius * 9 / 5 + 32;

    // Static: only needs its input, creates a new object
    public static Temperature FromFahrenheit(double value) =>
        new((value - 32) * 5 / 9);
}

var t = new Temperature(100);
double f = t.ToFahrenheit();                       // needs an object
var t2 = Temperature.FromFahrenheit(212);          // called on the type
```

| | Instance method | Static method |
|---|---|---|
| Called on | An object | The type |
| Can read `this` / instance fields? | **Yes** | **No** (no current object) |
| Can use objects passed as arguments? | Yes | **Yes** |
| Good for | Behavior tied to the object's data | Factories, calculations from arguments only, helpers |

> [!tip] Memory aid
> Instance method → **needs an object**. Static method → **called on the class**. A static method can still work with objects passed in as parameters.

### Common good uses of static methods in normal classes
- **Factory methods:** `Temperature.FromFahrenheit(...)`, `DateTime.Parse(...)`
- **Pure calculations** based only on arguments
- **Private static helpers** that don't touch instance fields

---

## 6. Static Class vs Normal Class: Comparison

| Feature | Normal class | Static class |
|---|---|---|
| Instantiation (`new`) | Allowed | **Not allowed** |
| Instance members | Yes | **No** |
| Static members | Yes | Yes |
| Inheritance | Can inherit / be inherited | **Cannot** inherit or be a base |
| Implements interfaces | Yes | **No** |
| Per-object state | Yes | No |
| Dependency injection / mocking | Easy | Hard |
| Extension methods | Not allowed (must be in static class) | **Required** place |

A normal class can also hold static members:

```csharp
public class User
{
    public string Name { get; set; }             // instance: one per object
    public static int TotalUsers { get; set; }   // static: one shared per type
}
```

> [!note] Do not confuse
> **Static members** and **static classes** are related, but not the same thing. A normal class can have static members without being a static class.

---

## 7. Design Notes and Pitfalls

> [!warning] Watch out
> - **Static mutable state = hidden global state.** Shared across the whole app, hard to reason about and hard to test.
> - **Thread-safety:** static fields are shared across threads. Mutating them without locking can cause race conditions.
> - **Testability:** code that calls static methods directly is hard to replace with a mock. Wrap in an interface-backed instance service if you need that.
> - **Static is not "faster".** The real reason to choose it is **design intent**, not performance.
> - **Static methods can't use `this`**, and can't call instance members without an object reference.
> - **Don't dump unrelated helpers** into one giant `Utils` static class. Group by purpose (`DateHelper`, `StringHelper`).

---

## 8. Interview Section

### 8.1 Main question: "What is a static class, and when would you use it?"

> [!quote] Say this (30-45 sec answer)
> "A static class is a class that can't be instantiated and contains only static members, so you call everything through the class name. I use it to group functionality that doesn't need individual objects or per-object state, like math, conversion, or formatting utilities. Under the hood it's abstract and sealed, so it can't be instantiated or inherited, and it can't implement interfaces.
>
> I'd choose a normal class when I need objects with their own state, or when the class has dependencies, needs to implement an interface, be injected, or be mocked in tests. For example, `Math` is a good static class, but an `EmailService` should be an instance class behind an interface.
>
> And inside a normal class, I make a method static when it doesn't depend on the current object's data, like a factory method, and instance when it uses the object's state."

### 8.2 Follow-up Q&A

**Q: What is object state?**
A: The data an individual object holds at a particular moment. Each instance has its own copy.

**Q: Can a static class have instance members?**
A: No. All members must be static (constants and nested types are also allowed).

**Q: Can a normal class have static members?**
A: Yes. A normal class can mix instance and static members.

**Q: Can a static method access instance fields?**
A: Not directly, because there's no current object. It can access them through an object passed in as an argument.

**Q: Can a static class implement an interface or be inherited?**
A: No to both. It derives only from `object` and is sealed.

**Q: Why not make every service a static class?**
A: Services often need configuration, dependencies, replaceable implementations, and testability. Static classes can't implement interfaces or be injected, so instance-based services are a better design.

**Q: Are static methods faster than instance methods?**
A: The difference is negligible in practice. Choose static for design reasons (no state needed), not performance.

**Q: Where must extension methods be defined?**
A: In a non-generic, non-nested **static class**.

**Q: Static class vs singleton?**
A: A static class can't implement interfaces, be passed as a parameter, or be mocked. A singleton is a normal class with one instance, so it can implement interfaces and be injected.

**Q: What is a static constructor?**
A: A parameterless constructor that runs once, automatically, before the type is first used. Used to initialize static data. Allowed in both static and normal classes.

### 8.3 Self-test (cover the answers)

- [ ] What is object state? Give an example.
- [ ] State the one-question test for choosing instance vs static.
- [ ] Why is `EmailService` better as an instance class than a static class?
- [ ] Can a static method read instance fields? How can it work with objects?
- [ ] List 3 things a static class cannot do.
- [ ] Give one good use of a static method inside a normal class.
- [ ] Why are static methods not "automatically faster"?

---

## 9. Quick Summary

```
STATIC CLASS    no new | static members only | no inheritance | no interfaces | utilities, extensions
NORMAL CLASS    new | instance + static members | state, DI, interfaces, mocking
INSTANCE METHOD needs this object's data
STATIC METHOD   needs only arguments | factories | pure calculations
RULE OF THUMB   No state + no dependencies = consider static. Otherwise = instance.
```

---

## 10. Related Notes
- [[CSharp - Ways to Define a Class]]
- [[CSharp - Modifiers]]
- [[C# - Dependency Injection]]
- [[C# - Extension Methods]]
- [[C# - Singleton Pattern]]
