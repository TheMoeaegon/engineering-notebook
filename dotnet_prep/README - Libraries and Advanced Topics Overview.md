---
title: README - Libraries and Advanced Topics Overview
tags: [csharp, dotnet, readme, overview, libraries, bcl, runtime]
aliases: [Libraries overview, Advanced topics overview, Language vs runtime vs library]
created: 2026-12-01
status: reviewed
---

# README: Common Libraries and Advanced Topics (Overview)

> [!abstract] What this note is
> A map of the **libraries and advanced topics** you use in everyday C# work. The key idea: **most of what you'll learn next is not C# the language.** It is the **.NET runtime and libraries** that C# code uses. Knowing which layer something belongs to helps you learn it, search for it, and answer interview questions precisely.

Index of all notes: [[README - C# Notes Index]]

---

## 1. Programming Is More Than Syntax

Programming in any ecosystem is much more than just the syntax, and C# is no different. It involves using a variety of **libraries and tools** that help you interact with the world around your application (files, networks, databases, JSON, threads).

In C#, there are a number of common libraries and advanced topics that enhance your development capabilities:

- **Libraries** provide additional, ready-made functionality.
- **Advanced concepts** help you write more efficient and effective code.

---

## 2. Language vs Runtime vs Library (the important distinction)

> [!warning] This is NOT a language feature
> The topics in this section (files, JSON, HTTP, tasks, reflection...) are provided by **.NET libraries and the runtime**, not by the C# language itself. The language only gives you the *syntax* to use them.

### 2.1 The layers

```mermaid
flowchart TD
    A["Your code<br/>(application)"] --> B["Frameworks<br/>ASP.NET Core, EF Core, WPF..."]
    B --> C["Base Class Library (BCL)<br/>System.* namespaces: List, File, HttpClient, Task..."]
    C --> D["Runtime (CLR)<br/>JIT, garbage collector, type system, thread pool"]
    A -. "written in" .-> E["C# language + compiler<br/>syntax, keywords, compile-time rules"]
    E -. "compiles to IL, runs on" .-> D
```

| Layer                        | What it is                                                    | Examples                                                                                                             |
| ---------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Language (C#)**            | Syntax and rules the **compiler** understands                 | `class`, `record`, `foreach`, lambdas `=>`, `async` / `await`, `yield`, LINQ query syntax (`from ... select`), `var` |
| **Compiler**                 | Turns C# into **IL** (intermediate language)                  | Rewrites `async` methods into state machines, `yield` into iterator classes                                          |
| **Runtime (CLR)**            | Runs the IL                                                   | JIT compilation, **garbage collection**, type safety, **thread pool**, exceptions                                    |
| **Base Class Library (BCL)** | Ready-made types in `System.*` namespaces that ship with .NET | `List<T>`, `Dictionary`, `File`, `HttpClient`, `Task`, `JsonSerializer`, `Enumerable`                                |
| **Frameworks**               | Larger libraries for application types                        | ASP.NET Core (web), Entity Framework Core (database), WPF/MAUI (UI)                                                  |
| **Packages / tools**         | Extra libraries and tooling                                   | NuGet packages, `dotnet` CLI                                                                                         |

### 2.2 "Is it language, runtime, or library?" examples

| Thing | Layer | Why |
|---|---|---|
| `async` / `await` | **Language** | Keywords the compiler transforms |
| `Task`, `Task<T>` | **Library** (`System.Threading.Tasks`) | A normal type in the BCL |
| Thread pool that runs continuations | **Runtime** | Managed by the CLR |
| `foreach` | **Language** | Keyword (needs a type with `GetEnumerator`) |
| `IEnumerable<T>`, `List<T>` | **Library** (`System.Collections.Generic`) | Types, not syntax |
| `yield return` | **Language** | Compiler builds the iterator |
| `Where`, `Select` | **Library** (`System.Linq`) | Extension methods on `IEnumerable<T>` |
| `from x in y select x` | **Language** | Query syntax translated by the compiler |
| `=>` lambda | **Language** | Syntax; becomes a **library** delegate (`Func`) |
| `HttpClient` | **Library** (`System.Net.Http`) | Plain class |
| JSON serialization | **Library** (`System.Text.Json`) | Plain classes |
| Garbage collection | **Runtime** | Not in your code at all |
| Reflection | **Library + runtime** | API in `System.Reflection`, data from the runtime's metadata |

> [!tip] Interview line
> "`async` and `await` are **language features**, but `Task`, `HttpClient` and the thread pool are **library and runtime** pieces. The compiler rewrites an `async` method into a state machine that works with `Task`."

> [!info] Why this matters
> - **Interview precision:** "Is `List<T>` a C# feature?" No, it is a BCL type. "Is `async` a library?" No, it is a language feature that works with library types.
> - **Learning:** language features follow **C# version** (e.g. C# 12). Libraries follow **.NET version** (e.g. .NET 8) and may be separate **NuGet packages**.
> - **Searching:** look in "C# language reference" for keywords and in the ".NET API browser" for types.

---

## 3. Key Libraries

C# and .NET provide a rich set of libraries that are essential for a variety of programming tasks. These libraries extend the capabilities of the language and provide ready-made solutions for common problems.

| Namespace                | What it provides                                                                             | Key types                                             | Notes in this vault                           |
| ------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------- |
| `System.Collections`     | Classes and interfaces for working with collections, such as lists, dictionaries, and queues | `ArrayList`, `Hashtable`                              | [[CSharp - Collections Overview]]             |
| `System.IO`              | Types that allow reading and writing to files and streams                                    | `File`, `Directory`, `Path`, `Stream`, `StreamReader` | Planned                                       |
| `System.Net`             | A simple programming interface for many of the protocols used on the Internet                | `IPAddress`, `Dns`, sockets                           | Planned                                       |
| `System.Text.Json`       | Serialize and deserialize JSON data                                                          | `JsonSerializer`, `JsonDocument`                      | Planned                                       |
| `System.Net.Http`        | Making HTTP requests and receiving HTTP responses                                            | `HttpClient`, `HttpResponseMessage`                   | Used in [[CSharp - Asynchronous Programming]] |
| `System.Linq`            | Classes and methods for querying and manipulating data in collections                        | `Enumerable`, `Queryable`                             | [[CSharp - LINQ]]                             |
| `System.Threading.Tasks` | Classes and methods for managing asynchronous operations                                     | `Task`, `Task<T>`, `Parallel`                         | [[CSharp - Asynchronous Programming]]         |
| `System.Reflection`      | Inspecting and manipulating assemblies, modules, and types at runtime                        | `Assembly`, `Type`, `MethodInfo`                      | Planned                                       |

> [!warning] Correction: `System.Collections` vs `System.Collections.Generic`
> The everyday **generic** collections (`List<T>`, `Dictionary<TKey, TValue>`, `HashSet<T>`, `Queue<T>`, `Stack<T>`) live in **`System.Collections.Generic`**. The plain `System.Collections` namespace holds the **older non-generic** types (`ArrayList`, `Hashtable`). `ImmutableArray<T>` is in `System.Collections.Immutable`.

> [!warning] Correction: `System.Threading.Tasks` and threads
> `System.Threading.Tasks` is about **tasks** (units of asynchronous or parallel work). The **thread** types themselves (`Thread`, `Monitor`, `Interlocked`, `CancellationToken`...) live in **`System.Threading`**. Tasks usually run on **thread-pool** threads managed by the runtime, so you rarely create threads yourself.

> [!note] Namespace vs assembly vs package
> - A **namespace** (`System.IO`) is just a naming group for types, used with `using System.IO;`.
> - An **assembly** is the compiled file (`.dll`) that contains types.
> - A **NuGet package** is a shareable bundle of assemblies. Most `System.*` types above ship **with .NET** (no install). Some libraries, such as the `Microsoft.Extensions.*` family (DI, logging, configuration), are separate packages.

### Other libraries worth knowing by name

| Namespace | Provides |
|---|---|
| `System.Threading` | Threads, locks, `CancellationToken`, `Interlocked` |
| `System.Text` | `StringBuilder`, `Encoding`, regular expressions (`System.Text.RegularExpressions`) |
| `System.Diagnostics` | `Stopwatch`, `Debug`, process info |
| `System.Globalization` | Culture-aware formatting and parsing |
| `Microsoft.Extensions.*` | Dependency injection, logging, configuration (separate packages) |

---

## 4. Advanced Topics (roadmap)

These are concepts that build on the libraries above. Notes are added as they are written.

| Topic | Layer | Status | Note |
|---|---|---|---|
| Asynchronous programming (`async` / `await`, `Task`) | Language + library + runtime | Done | [[CSharp - Asynchronous Programming]] |
| LINQ | Language + library | Done | [[CSharp - LINQ]] |
| Collections | Library | Done | [[CSharp - Collections Overview]] |
| File and stream I/O (`System.IO`) | Library | Planned | |
| JSON (`System.Text.Json`) | Library | Planned | |
| HTTP (`HttpClient`) | Library | Planned | |
| Reflection | Library + runtime | Planned | |
| Threading and parallelism | Library + runtime | Planned | |
| Dependency injection | Library / framework | Planned | |
| Entity Framework Core (databases) | Framework | Planned | |

---

## 5. How to Use These READMEs

- **This note** explains *what kind of thing* each library or topic is (language vs runtime vs library).
---

## 6. Quick Recap (interview ready)

> [!quote] Say this
> "C# is the language, and the compiler turns it into IL. The **CLR** is the runtime that executes it with JIT, garbage collection and the thread pool. The **Base Class Library** is the set of `System.*` types that come with .NET, things like collections, `System.IO`, `System.Text.Json`, `HttpClient` and `System.Linq`. Frameworks like ASP.NET Core and EF Core sit on top. So when I use `await`, that's a language feature, but `Task` and `HttpClient` are library types and the continuation runs on a runtime thread pool."

> [!question]- Are `List<T>` and `Dictionary` part of the C# language?
> No. They are types in the Base Class Library (`System.Collections.Generic`). The language only provides the syntax to declare and use them (generics, collection initializers, `foreach`).

> [!question]- Is LINQ a language feature or a library?
> Both. The query syntax (`from ... select`) and lambdas are language features. The operators (`Where`, `Select`) are library extension methods in `System.Linq`.

> [!question]- What is the BCL?
> The Base Class Library: the core set of types in the `System.*` namespaces that ship with .NET (collections, I/O, text, threading, networking, and more).

> [!question]- What is the CLR?
> The Common Language Runtime: it loads and runs your compiled IL, JIT-compiles it to machine code, manages memory with the garbage collector, enforces type safety and manages the thread pool.

> [!question]- Which version number applies to a language feature vs a library?
> Language features are tied to the **C# version** (e.g. collection expressions in C# 12). Libraries are tied to the **.NET version** (e.g. new LINQ methods in a newer .NET) or to a NuGet package version.

---

## 7. Related Notes
- [[README - C# Notes Index]]
- [[CSharp - Asynchronous Programming]]
- [[CSharp - LINQ]]
- [[CSharp - Collections Overview]]
