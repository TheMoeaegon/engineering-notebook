---
title: C# - Ways to Define a Class
tags: [csharp, oop, interview, class, dotnet]
aliases: [C# class types, class types in C#]
created: 2026-12-01
status: reviewed
---

# C# - Ways to Define a Class

> [!abstract] One-line summary
> C# has no "one way" to define a class. Think of it as **one keyword (`class`) + variations** that change *how it is declared*, *how it behaves*, and *how it is organized*.

---

## 0. Mental Model (read this first)

Instead of memorizing 9 things, group them into **3 axes**:

| Axis | Question it answers | Options |
|---|---|---|
| **Declaration style** | How do I write the class? | Standard, Primary Constructor, Record, Anonymous |
| **Behavior modifier** | How can it be used / inherited? | `static`, `abstract`, `sealed` |
| **Structure / organization** | Where does it live in code? | `partial`, Nested |

> [!tip] Interview trick
> Start your answer with the 3 axes. It shows structure before you list anything.

---

## 1. Declaration Styles

### 1.1 Standard Class
The default. Fields, properties, methods, mutable state.

```csharp
public class User
{
    public string Name { get; set; }
}
```

- **Use when:** general object with behavior and changing state.
- **Equality:** reference-based (two objects are equal only if same instance).

### 1.2 Primary Constructor Class (C# 12+)
Constructor parameters go in the class header. Removes constructor boilerplate.

```csharp
public class User(string name, int age)
{
    public string Name { get; } = name;
    public int Age { get; } = age;
}
```

- **Use when:** you want less boilerplate, especially with dependency injection.
- **Gotcha:** the parameters (`name`, `age`) are **not properties**. They are captured and available inside the class only. You must assign them to properties yourself if you want public access.
- **Equality:** still reference-based (it is a normal class).

### 1.3 Record Class (C# 9+)
A class designed to **hold data**. The compiler generates equality, `ToString()`, `Deconstruct`, and `with` support.

```csharp
public record User(string Name, int Age);

var a = new User("Ali", 20);
var b = new User("Ali", 20);
Console.WriteLine(a == b);          // True  (value-based equality)
var c = a with { Age = 21 };        // non-destructive copy
```

- **Use when:** DTOs, API models, immutable data, value-like objects.
- **Equality:** **value-based** (compares data, not memory reference).
- **Properties:** positional properties are `init`-only (immutable) by default.
- **Still a reference type** (lives on the heap). `record struct` is the value-type version.

### 1.4 Anonymous Type
Nameless, read-only object created on the fly. Compiler generates the class for you.

```csharp
var person = new { Name = "Alice", Age = 30 };
```

- **Use when:** quick temporary shape inside a single method, mostly LINQ projections.
- **Limits:** read-only properties, cannot be returned cleanly from a method (no type name), local scope only.
- **Equality:** value-based (compares properties).

> [!note] Technically
> An anonymous type is not something you "define" with the `class` keyword. It is a compiler-generated class. Many lists still include it, so know it.

---

## 2. Behavior Modifiers

These combine with `class` to control **instantiation and inheritance**.

### 2.1 `static class`
Cannot be instantiated and cannot be inherited. Contains only static members.

```csharp
public static class StringUtils
{
    public static string Shout(string s) => s.ToUpper() + "!";
}
```

- **Use when:** pure utility/helper functions with no state per object.
- **Examples:** `Math`, `Console`, `Path`.
- Also required for **extension methods**.

### 2.2 `abstract class`
Incomplete base blueprint. Cannot be instantiated directly. Child classes must inherit and implement abstract members.

```csharp
public abstract class Shape
{
    public abstract double Area();          // must be overridden
    public void Describe() => Console.WriteLine("I am a shape"); // shared logic
}
```

- **Use when:** shared base logic + forced contract for children.
- Can have fields, constructors, and implemented methods (unlike a classic interface).

### 2.3 `sealed class`
Cannot be inherited.

```csharp
public sealed class SecurityToken { }
```

- **Use when:** you want to lock the design (security, stability) or allow minor JIT optimizations.
- You can also seal an individual `override` method.

---

## 3. Structural Ways

### 3.1 `partial class`
One class split across multiple files. Compiler merges them into one.

```csharp
// User.cs
public partial class User { public string Name { get; set; } }

// User.Methods.cs
public partial class User { public void SayHi() { } }
```

- **Use when:** generated code (designers, source generators, EF scaffolding) mixed with your own code.
- **Rules:** all parts need the `partial` keyword, same namespace, same accessibility.

### 3.2 Nested Class
A class declared inside another class.

```csharp
public class Order
{
    private class OrderValidator { }   // only Order can use it
}
```

- **Use when:** helper that only the outer class needs (encapsulation).
- Can be `private`, `protected`, `public`, etc.

---

## 4. Quick Comparison Table

| Type | Instantiate? | Inherit? | Equality | Typical use |
|---|---|---|---|---|
| Standard | Yes | Yes | Reference | General objects |
| Primary ctor | Yes | Yes | Reference | Less boilerplate / DI |
| `record` | Yes | Yes | **Value** | DTOs, immutable data |
| Anonymous | Yes (`new {}`) | No | Value | Temporary LINQ shape |
| `static` | **No** | **No** | n/a | Utilities, extensions |
| `abstract` | **No** | Must | Reference | Shared base + contract |
| `sealed` | Yes | **No** | Reference | Lock down design |
| `partial` | Yes | Yes | Reference | Split across files |
| Nested | Yes | Yes | Reference | Private helper |

> [!example] Decision cheat-sheet
> - Needs behavior and mutable state → **standard class**
> - Just carries data → **record**
> - Only helper functions → **static**
> - Shared logic for children → **abstract**
> - Must not be extended → **sealed**
> - Throwaway shape in one method → **anonymous type**

---

## 5. Common Pitfalls

> [!warning] Watch out
> - **Primary constructor parameters are not properties.** They are only accessible inside the class.
> - **`record` is still a reference type.** It only *behaves* like a value for equality.
> - **`static` classes cannot have instance members** and cannot be `new`-ed.
> - **`abstract` and `sealed` together are invalid** (contradiction: must inherit vs cannot inherit). Same for `abstract static`.
> - **Anonymous types are read-only**, so you cannot change a property after creation.
> - Modifiers can combine: `public sealed partial class`, `public abstract partial class`.

---

## 6. Interview Section

### 6.1 Main question: "In how many ways can you define a class in C#?"

> [!quote] Say this (30-45 sec answer)
> "In C#, there isn't a fixed number, because it's really one `class` keyword with variations. I group them into three categories.
>
> First, **declaration style**: a standard class, a class with a primary constructor from C# 12 to reduce boilerplate, a **record** for immutable data with value-based equality, and **anonymous types** for quick throwaway objects, mostly in LINQ.
>
> Second, **behavior modifiers**: **static** for utility classes that can't be instantiated, **abstract** for base classes that force children to implement members, and **sealed** to prevent inheritance.
>
> Third, **structural options**: **partial** classes to split one class across files, which is common with generated code, and **nested** classes for private helpers.
>
> And I pick based on need: a record for DTOs, static for helpers, abstract for shared base logic, sealed when I want to lock the design."

### 6.2 Follow-up Q&A (quick answers)

**Q: Class vs Record?**
A: Class has reference equality and is usually mutable. Record is designed for data: value-based equality, auto `ToString`, `with` expressions, and immutable by default with positional syntax. Both are reference types (unless `record struct`).

**Q: Abstract class vs Interface?**
A: Abstract class can hold state (fields), constructors, and implemented methods, but a class can inherit only **one**. An interface defines a contract and a class can implement **many**. (Modern interfaces allow default methods, but still no instance state.)

**Q: Abstract vs Static class?**
A: Abstract is meant to be inherited, cannot be instantiated. Static cannot be instantiated or inherited, only holds static members.

**Q: Why use `sealed`?**
A: Prevent unwanted inheritance, protect design/security, and it can give small performance benefits because virtual calls can be resolved more directly.

**Q: Why use `partial`?**
A: Mainly to separate generated code from hand-written code, so regenerating doesn't overwrite your changes. Also useful to split a very large class by responsibility.

**Q: What does a primary constructor give me?**
A: Removes repetitive constructor code. Parameters are in scope for the whole class body, but they are not auto-exposed as properties (unlike a positional `record`).

**Q: Can an anonymous type be returned from a method?**
A: Technically only as `object` or `dynamic`, which loses type safety. If you need to return it, create a named type or a record instead.

**Q: Can a static class inherit or be inherited?**
A: No. It implicitly derives only from `object` and is sealed.

**Q: When would you use a nested class?**
A: When a helper type is only meaningful to the outer class and should be hidden from the rest of the code (better encapsulation).

### 6.3 Self-test (cover the answers)

- [ ] Name the 3 axes of defining a class.
- [ ] What equality does a record use? Is it a reference or value type?
- [ ] Why can't you `new` an abstract class?
- [ ] Are primary constructor parameters properties?
- [ ] Which two modifiers cannot be combined and why?
- [ ] Which one is used for extension methods?

---

## 7. Related Notes
- [[C# - Class vs Struct]]
- [[C# - Abstract Class vs Interface]]
- [[CSharp - Modifiers|C# Access modifiers]]
- [[C# - Reference Types vs Value Types]]
- [[C# - Extension Methods]]
