---
title: C# - Modifiers
tags: [csharp, oop, interview, modifiers, access-modifiers]
aliases: [C# modifiers, access modifiers, class modifiers, method modifiers]
created: 2026-12-01
status: reviewed
---

# C# - Modifiers

> [!abstract] One-line summary
> Modifiers are keywords placed before a declaration to change **who can see it** (access) or **how it behaves** (behavior). Some work on many targets (class, method, field), some on only one. The skill is knowing **which modifier fits which target**.

Related: [[CSharp - Ways to Define a Class]]

---

## 0. Mental Model

| Category | Question it answers | Examples |
|---|---|---|
| **Access modifiers** | Who can see/use this? | `public`, `internal`, `private`, `protected`... |
| **Behavior modifiers** | How does this act? | `static`, `abstract`, `sealed`, `virtual`, `readonly`... |

> [!tip] Interview trick
> Say: "Access modifiers control **visibility**. Behavior modifiers control **inheritance, lifetime, and mutability**." Then give examples of each.

---

## 1. Access Modifiers (Visibility)

| Modifier | Top-level type | Nested type / member | Who can access |
|---|---|---|---|
| `public` | Yes | Yes | Anyone, any assembly |
| `internal` | Yes (**default**) | Yes | Same assembly (project) |
| `file` (C# 11) | Yes | **No** | Same `.cs` file only |
| `private` | **No** | Yes (**default**) | Same containing type only |
| `protected` | **No** | Yes | Containing type + derived classes |
| `protected internal` | **No** | Yes | Same assembly **OR** derived class anywhere |
| `private protected` | **No** | Yes | Same assembly **AND** derived class |

> [!info] Why can't a top-level class be `private` or `protected`?
> There is no outer class to hide it inside. A private top-level class would be unusable by anyone.

### Defaults (frequently asked)

| Target | Default access |
|---|---|
| Top-level class | `internal` |
| Class members (fields, methods, properties) | `private` |
| Nested class | `private` |
| Interface members | `public` |
| Enum members | `public` |

### Easy way to remember the combos
- `protected internal` = **OR** (more open, either condition works)
- `private protected` = **AND** (more restricted, both conditions needed)

### `internal` vs `file`
- `internal`: visible across the whole project.
- `file`: visible only in that one file. Mostly used by source generators to avoid name clashes.

```csharp
file class Helper { }          // only this .cs file can see it
internal class Service { }     // whole assembly can see it
```

---

## 2. Behavior Modifiers: Where Each One Works

### Applicability Matrix

| Modifier | Class | Method | Field | Property | Notes |
|---|:-:|:-:|:-:|:-:|---|
| `static` | Yes | Yes | Yes | Yes | Also constructors, events, operators |
| `abstract` | Yes | Yes | **No** | Yes | Method/property has no body |
| `sealed` | Yes | Override only | **No** | Override only | Stops inheritance/overriding |
| `partial` | Yes | Yes | **No** | Yes (C# 13) | Also structs, interfaces |
| `virtual` | **No** | Yes | **No** | Yes | Allows overriding |
| `override` | **No** | Yes | **No** | Yes | Replaces virtual/abstract member |
| `async` | **No** | Yes | **No** | **No** | Also lambdas, local functions |
| `readonly` | **No** | **No** | Yes | **No** | Struct members/`readonly struct` are special cases |
| `const` | **No** | **No** | Yes | **No** | Also local variables |
| `volatile` | **No** | **No** | Yes | **No** | Thread-safety hint |
| `required` (C# 11) | **No** | **No** | Yes | Yes | Must be set at object creation |
| `new` (hiding) | Nested only | Yes | Yes | Yes | Hides inherited member |
| `unsafe` | Yes | Yes | Yes | Yes | Pointer code |
| `extern` | **No** | Yes | **No** | Yes | Method implemented externally (e.g. DLL import) |

> [!warning] Correction to a common misconception
> `extern` is **not** for classes or fields. It marks a method (or property/event/operator) whose implementation is outside the C# code, usually with `[DllImport]`.

---

## 3. Modifiers by Target (Group by "what am I declaring?")

### 3.1 Class modifiers
`public`, `internal`, `file`, `static`, `abstract`, `sealed`, `partial`, `unsafe` (and `private`/`protected` etc. when nested)

```csharp
public abstract partial class Shape { }
internal sealed class Token { }
```

### 3.2 Method modifiers
`static`, `abstract`, `virtual`, `override`, `sealed` (with override), `async`, `new`, `partial`, `extern`, `unsafe`, plus any access modifier

```csharp
public virtual void Speak() { }
public override sealed void Speak() { }
public async Task<int> LoadAsync() => 1;
```

### 3.3 Field modifiers
`static`, `readonly`, `const`, `volatile`, `required`, `new`, `unsafe`, plus any access modifier

```csharp
private readonly int _id;
public const double Pi = 3.14159;
private static int _count;
private volatile bool _running;
```

---

## 4. Key Pairs to Understand Deeply

### 4.1 `const` vs `readonly`

| | `const` | `readonly` |
|---|---|---|
| Value known at | **Compile time** | **Runtime** |
| Assigned | At declaration only | At declaration **or** in constructor |
| Implicitly static? | **Yes** | No (add `static readonly` if needed) |
| Allowed types | Primitives, string, enum, null | Any type |
| Can differ per instance? | No | **Yes** |

```csharp
public const int MaxUsers = 100;                 // baked into the compiled code
public readonly DateTime CreatedAt = DateTime.Now; // decided when object is created
```

> [!warning] Gotcha
> `const` values are copied into other assemblies at compile time. If you change a `const` in a library, dependent projects must be **recompiled** to see it. `static readonly` avoids this.

### 4.2 `virtual` vs `abstract` vs `override`

| | `virtual` | `abstract` | `override` |
|---|---|---|---|
| Has a body? | Yes (default behavior) | **No** | Yes |
| Child must implement? | **No** (optional) | **Yes** (mandatory) | n/a |
| Where allowed | Any class | Only in `abstract` class | Child class |

```csharp
public abstract class Animal
{
    public virtual void Eat() => Console.WriteLine("Eating");  // optional to override
    public abstract void Speak();                              // must override
}

public class Dog : Animal
{
    public override void Speak() => Console.WriteLine("Woof");
    public override void Eat() => Console.WriteLine("Dog eats"); // optional
}
```

### 4.3 `override` vs `new` (hiding)

| | `override` | `new` |
|---|---|---|
| Needs base `virtual`/`abstract`? | **Yes** | No |
| Polymorphism? | **Yes**, runtime type decides | **No**, reference type decides |
| Intent | Replace behavior | Hide a base member |

> [!tip] Interview line
> "`override` participates in polymorphism. `new` just hides the base member, so the method called depends on the **variable's declared type**, not the object's real type."

### 4.4 `static` (belongs to type, not object)
- One copy shared across all instances.
- Accessed via the type name: `Counter.Total`.
- Static members cannot access instance members directly.

---

## 5. Illegal Combinations (very common interview trap)

| Combination | Why it's invalid |
|---|---|
| `abstract` + `sealed` | Must be inherited vs cannot be inherited |
| `abstract` + `static` | Static cannot be overridden |
| `abstract` + `virtual` | Redundant, abstract is already virtual-like |
| `abstract` + `private` | Child could never see it to implement it |
| `virtual` + `private` | Child could never override it |
| `virtual` + `static` | Static members are not polymorphic |
| `static` + `override` | Same reason |
| `sealed` on a plain method | `sealed` on a method only works **with** `override` |
| `static const` | `const` is already implicitly static |
| `const` + `readonly` | Redundant/contradictory |

> [!example] Valid combos worth remembering
> `public static readonly`, `public sealed override`, `public abstract partial class`, `private protected`, `internal sealed`

---

## 6. Interview Section

### 6.1 Main question: "What are modifiers in C#? Are they the same for class, method, and field?"

> [!quote] Say this (30-45 sec answer)
> "Modifiers are keywords that change how a type or member is declared. They fall into two groups.
>
> **Access modifiers** control visibility: `public`, `internal`, `private`, `protected`, plus the combinations `protected internal` and `private protected`, and `file` from C# 11. Some depend on the target. For example, a top-level class can only be `public`, `internal`, or `file`, while members default to `private`.
>
> **Behavior modifiers** change how something acts, and many are target-specific. `abstract`, `sealed` and `partial` apply to classes and methods. `virtual`, `override` and `async` are method-only. `readonly`, `const` and `volatile` are for fields. And `static` works across classes, methods and fields.
>
> So no, they're not all interchangeable: the compiler enforces which modifier is valid where."

### 6.2 Follow-up Q&A

**Q: Default access modifier of a class? Of a member?**
A: Top-level class is `internal`. Members (and nested classes) are `private`.

**Q: Difference between `protected internal` and `private protected`?**
A: `protected internal` = same assembly **or** derived class. `private protected` = same assembly **and** derived class. The second is stricter.

**Q: `const` vs `readonly`?**
A: `const` is compile-time, implicitly static, limited types. `readonly` is runtime, set in constructor, can differ per instance, any type.

**Q: `virtual` vs `abstract`?**
A: `virtual` gives a default body and overriding is optional. `abstract` has no body and overriding is mandatory, and it can only exist in an abstract class.

**Q: `override` vs `new`?**
A: `override` gives polymorphism (runtime type decides). `new` hides the base member (declared type decides).

**Q: Why is `sealed` often used with `override`?**
A: To stop further overriding down the chain while still customizing the parent's behavior.

**Q: What does `static` mean for a class vs a field?**
A: Static class: cannot be instantiated, holds only static members. Static field: a single shared copy for the whole type, not per object.

**Q: What does `volatile` do?**
A: Tells the compiler/runtime that a field may be changed by other threads, so reads/writes aren't cached or reordered in unsafe ways. (It does not make operations atomic or replace locking.)

**Q: What does `file` do?**
A: A C# 11 access level for types, limiting visibility to a single source file.

**Q: What is `required`?**
A: C# 11. Forces callers to set that property/field in the object initializer, otherwise it's a compile error.

### 6.3 Self-test (cover the answers)

- [ ] Name all access modifiers and the default for a top-level class and a member.
- [ ] Why can't a top-level class be `private`?
- [ ] Which modifiers apply to methods only? To fields only?
- [ ] `const` vs `readonly`: three differences.
- [ ] `virtual` vs `abstract` vs `override` in one sentence each.
- [ ] Why is `abstract sealed` invalid?
- [ ] `protected internal` vs `private protected`: which is stricter?

---

## 7. One-Page Cheat Sheet

```
ACCESS     public > protected internal > internal > private protected > protected > private
           (file = single-file visibility, types only)

CLASS      static | abstract | sealed | partial | unsafe
METHOD     static | abstract | virtual | override | sealed override | async | new | partial | extern
FIELD      static | readonly | const | volatile | required | new

DEFAULTS   top-level class = internal | member = private | nested = private
```

> [!note] The ordering of access levels above is a rough openness guide. `protected internal` and `private protected` are not strictly comparable to `internal` in every case, so rely on the table in section 1 for exact rules.

---

## 8. Related Notes
- [[CSharp - Ways to Define a Class]]
- [[C# - Abstract Class vs Interface]]
- [[C# - Polymorphism and Method Overriding]]
- [[CSharp - Static vs Instance|C# - Static Members|]]
- [[C# - Reference Types vs Value Types]]
