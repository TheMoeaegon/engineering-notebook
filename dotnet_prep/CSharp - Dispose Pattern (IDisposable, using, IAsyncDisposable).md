---
title: C# - Dispose Pattern (IDisposable, using, IAsyncDisposable)
tags: [csharp, dispose, idisposable, using, iasyncdisposable, garbage-collector, resources, interview]
aliases: [Dispose pattern, IDisposable, using statement, await using, unmanaged resources, resource cleanup]
created: 2026-12-01
status: reviewed
---

# C# - Dispose Pattern (`IDisposable`, `using`, `IAsyncDisposable`)

> [!abstract] One-line summary
> The garbage collector cleans up **memory**, but not things like **database connections, file handles and network connections**. Types that hold such resources implement **`IDisposable`**, and you release them promptly with **`Dispose()`**, which the **`using`** statement calls for you **even when an exception happens**.

Related: [[README - Libraries and Advanced Topics Overview]] | [[README - C# Notes Index]] | [[CSharp - Asynchronous Programming]]

> [!info] Language vs runtime vs library
> This topic touches all three layers: **`using`** / **`await using`** are **language** features, **`IDisposable`** / **`IAsyncDisposable`** are **library** interfaces, and the **garbage collector** is the **runtime**. See [[README - Libraries and Advanced Topics Overview]].

> [!info] How to read this note
> This note merges two sources: the **written lesson** (the main text and code) and the **video explanation** (shown in boxes labelled *In plain words*). Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Mental Model

> [!tip] The library book analogy
> The garbage collector is like a **librarian who tidies the shelves eventually**. But if you **borrow a book** (a database connection) and just walk away, it stays checked out until the librarian happens to notice, and **nobody else can borrow it** in the meantime.
> `Dispose()` = **returning the book right now**.
> `using` = a **guarantee you'll return it**, even if you trip on the way out (an exception).

| | Memory (managed objects) | Other resources (connections, files, handles) |
|---|---|---|
| Cleaned by | **Garbage collector**, automatically, **eventually** | **You**, by calling `Dispose()` |
| Timing | Non-deterministic (GC decides) | **Deterministic** (you decide) |
| Risk if forgotten | Memory is reclaimed later | **Leaks**: connections exhausted, files locked |

---

## 1. Why Dispose Exists

The `Dispose` method is used to release **unmanaged resources** that an object holds. Unmanaged resources include things like file handles, network connections, database connections, and memory from other systems (such as native OS calls). Properly releasing these resources is crucial for **avoiding resource leaks** and ensuring that your application runs efficiently.

> [!quote] In plain words (from the video)
> - When a **value-type variable goes out of scope** (outside its curly braces), it is removed immediately.
> - **Reference types** are eventually removed by the **garbage collector**.
> - But some reference types **represent other things** (like a database connection), and disposing of them has to be **done explicitly**.
> - A connection stays alive until the developer closes it. The code doesn't know when it's appropriate to close it. Even if the variable is supposed to be collected, **it may be a while before the garbage collector gets to it**.
> - The dispose pattern gives developers **control over when resources are released**. That matters because you can only have **so many connections** to a database, and you don't want a bunch of **files held open** so other programs can't access them.

> [!warning] Correction / precision on "value types are removed immediately"
> That is a simplification. A **local** value-type variable disappears when its scope ends (its stack frame is popped), but value types stored **inside a class** live on the heap with that object. The key point for this topic is different: **neither the stack nor the GC releases non-memory resources.** Only your `Dispose` call (or `using`) does.

> [!info] Remember: what the GC does and doesn't do
> - The GC **reclaims memory** of objects that are no longer reachable.
> - It does **not** promptly close connections, release file locks or free native handles, and **it does not call `Dispose()` for you**. (A **finalizer** can act as a late safety net, but you can't rely on when or whether it runs.)
> - So "it'll be garbage collected" is **not** the same as "the resource is released".

### 1.1 Unmanaged Resources

- **File Handles:** resources used to read from or write to files.
- **Network Connections:** connections to network services or remote servers.
- **Database Connections:** connections to databases that need to be explicitly closed.
- **Memory from Other Systems:** memory allocated through native code or APIs that needs manual management.

Many .NET objects (e.g., `Stream`, `FileStream`, `SqlConnection`) rely on unmanaged resources and implement the `IDisposable` interface to ensure they are properly cleaned up.

> [!quote] In plain words (from the video)
> This is the idea of **unmanaged resources**. The .NET library manages a lot of things for you, but there are certain things it simply does not. **Database connections are among the most common.** If you open 100 connections, the **101st may fail**.

> [!note] Add-on: why "100"?
> With `SqlConnection`, .NET uses **connection pooling**, and the default pool size is **100**. Disposing (or closing) the connection **returns it to the pool** for reuse instead of physically closing it. If you forget, connections stay checked out and the pool can run dry, so new requests **hang or fail**. That is exactly the "101st connection" problem.

> [!tip] Add-on: how to tell if a type needs disposing
> If a type implements `IDisposable`, your IDE usually shows a hint/warning when you don't dispose it. Common ones: `Stream` / `FileStream` / `StreamReader` / `StreamWriter`, `SqlConnection` / `SqlCommand` / `DbContext` (EF Core), `HttpResponseMessage`, `Timer`, `CancellationTokenSource`, `SemaphoreSlim`.

---

## 2. The `IDisposable` Interface

The `IDisposable` interface is designed for types that need to release unmanaged resources. It contains a **single method, `Dispose`**, which should be implemented to free these resources.

Most of the time, you'll be implementing `Dispose` to clean up unmanaged resources used by that class (if they're not already being cleaned up elsewhere).

```csharp
public interface IDisposable
{
    void Dispose();
}
```

### 2.1 Example of the `IDisposable` Interface

The resource below uses a `SqlConnection`, which uses unmanaged resources. It's **EXTREMELY important** to call `Dispose` on the connection when you're done with it. For this example, since the `MyResource` class **creates and manages** the `SqlConnection`, it should also be **responsible for disposing** of it.

```csharp
public class MyResource : IDisposable
{
    private bool _disposed = false; // To detect redundant calls
    private SqlConnection _connection;

    // Implement IDisposable
    public void Dispose()
    {
        if (!disposed)
        {
            _connection.Dispose();

            // Free your own state (unmanaged objects).
            disposed = true;
        }
    }
}
```

> [!warning] Correction: this snippet won't compile or run as pasted
> - The field is `_disposed` but `Dispose` uses `disposed` (name mismatch).
> - `_connection` is never assigned, so `_connection.Dispose()` would hit `null`.
> - `UseResource()` (used later) doesn't exist yet.
>
> A working version of the same idea:
>
> ```csharp
> public sealed class MyResource : IDisposable
> {
>     private readonly SqlConnection _connection;
>     private bool _disposed;
>
>     public MyResource(string connectionString)
>     {
>         _connection = new SqlConnection(connectionString);   // we create it, so we own it
>     }
>
>     public void UseResource()
>     {
>         ObjectDisposedException.ThrowIf(_disposed, this);    // using a disposed object is a bug
>         _connection.Open();
>         // ... run commands
>     }
>
>     public void Dispose()
>     {
>         if (_disposed) return;     // safe to call more than once
>         _connection.Dispose();     // release the connection
>         _disposed = true;
>     }
> }
> ```

> [!quote] In plain words (from the video)
> - `IDisposable` is the interface that makes dispose work: it is simply a method called **`public void Dispose()`**.
> - It's common to have a **marker** ("has this object been disposed?"). If it **has** been disposed, just **exit the method**. If not, dispose of the connection so somebody else can use it, then **set the disposed variable to `true`**.
> - That way, if **multiple calls to `Dispose`** happen, you don't try to re-dispose something already disposed, which would probably cause an exception.

> [!info] Remember: the rules of a good `Dispose`
> 1. **Safe to call multiple times** (idempotent): the `_disposed` flag.
> 2. **Don't throw** from `Dispose` if you can avoid it.
> 3. **Dispose what you own**, i.e. objects your class created (see section 6).
> 4. After disposing, other members should throw **`ObjectDisposedException`**.

---

## 3. The `using` Statement

The `using` statement provides a convenient syntax that ensures the `Dispose` method is called automatically at the end of the block, **even if an exception occurs**.

For the example above, you would use the `MyResource` class like this:

```csharp
using (var myResource = new MyResource())
{
    myResource.UseResource();
}
```

You can also use the `using` statement at the beginning of a variable declaration to ensure it's disposed of when the **scope ends**:

```csharp
using var myResource = new MyResource();
myResource.UseResource();

//automatically disposed of when myResource goes out of scope
```

> [!quote] 🌶️🌶️🌶️ Author's opinion
> The inline `using` statement looks great, but the author vastly prefers `using` statements **within code blocks** so that it's **explicitly clear when the resource is expected to be disposed of**.

> [!quote] In plain words (from the video): why the author prefers the block form
> The declaration form disposes when the **variable drops out of scope**, but often you want to **keep doing a few more things** in that scope after you're finished with the resource. With a `using` **block**, the resource is released **as soon as the block ends**, and it's very explicit about when the resource goes away.

### 3.1 What `using` really is: `try` / `finally`

`using` is **syntactic sugar** (a convenience) for a **`try` / `finally`**, where the `finally` always calls `Dispose`:

```csharp
// What you write
using (var myResource = new MyResource())
{
    myResource.UseResource();
}

// Roughly what the compiler generates
var myResource = new MyResource();
try
{
    myResource.UseResource();
}
finally
{
    myResource?.Dispose();     // always runs, even on exception, return, or break
}
```

> [!warning] Correction on the transcript wording
> The video calls it a "giant try / catch / finally". It is just **`try` / `finally`**, with **no `catch`**. `using` does **not** swallow exceptions: the exception still propagates after `Dispose` runs.

> [!quote] In plain words (from the video): why this is critical
> If an exception happens inside a `using` block, the object is **still disposed**. Without `using`, if you have an object and **three statements below it**, and one of them throws, a `Dispose()` call placed **at the bottom of the method never runs**, because the exception skipped it.

```csharp
// Dangerous: Dispose is skipped if DoWork throws
var resource = new MyResource();
resource.DoWork();        // throws!
resource.Dispose();       // never reached: leak

// Safe
using (var resource2 = new MyResource())
{
    resource2.DoWork();   // throws, Dispose STILL runs
}
```

### 3.2 `using` block vs `using` declaration

| | `using` block | `using var` declaration (C# 8+) |
|---|---|---|
| Disposed when | **End of the block** `{ }` | **End of the enclosing scope** (method, block) |
| Nesting | Extra indentation | Cleaner, less nesting |
| Control of timing | **Explicit** and early | Tied to scope end |
| Author's preference | **Preferred** | Looks great, used less |

> [!tip] Add-on: multiple resources
> ```csharp
> using var first = new FileStream("a.txt", FileMode.Open);
> using var second = new FileStream("b.txt", FileMode.Open);
> // disposed in REVERSE order: second, then first
> ```
> Block form can stack too:
> ```csharp
> using (var a = new A())
> using (var b = new B())
> {
>     // both disposed at the end, b first
> }
> ```

> [!warning] Correction on the transcript: "it just needs a public `Dispose` method"
> The video says anything with a public `void Dispose()` can go in a `using`. For normal classes and structs, the type must actually **implement `IDisposable`** (or `IAsyncDisposable` for `await using`). The "just needs a `Dispose` method" shortcut applies only to **`ref struct`** types.

---

## 4. Async Dispose

With asynchronous programming, you can use **`await using`** to asynchronously dispose of objects that implement **`IAsyncDisposable`**. This is useful for **I/O-bound resources** that benefit from asynchronous disposal.

### Example

```csharp
await using (var stream = new FileStream("file.txt", FileMode.Open))
{
    // Use the stream
}
```

> [!quote] 🌶️🌶️🌶️ Author's opinion (rule of thumb)
> If your method is `async` and your resource is disposable, you should use **`await using`**. Otherwise, using `using` is fine.

> [!quote] In plain words (from the video)
> `IAsyncDisposable` is essentially a dispose method that **returns a task so you can `await` it**. It's a relatively recent addition and not super critical, but if it's available, use it, because **if you can be async all the way down, you should**. Still, wrapping the resource in a `using` matters most. Use `await using` where you can.

> [!warning] Correction: it returns `ValueTask`, not `Task`
> `IAsyncDisposable.DisposeAsync()` returns a **`ValueTask`** (a lightweight task-like type), which you can still `await`.
> ```csharp
> public interface IAsyncDisposable
> {
>     ValueTask DisposeAsync();
> }
> ```

> [!tip] Add-on
> - Declaration form: `await using var stream = new FileStream(...);`
> - Only works **inside an `async` method** (see [[CSharp - Asynchronous Programming]]).
> - A type may implement **both** `IDisposable` and `IAsyncDisposable`. If it implements **only** `IAsyncDisposable`, a plain `using` **won't compile**: you must use `await using`.
> - Implementing it yourself:
> ```csharp
> public class MyAsyncResource : IAsyncDisposable
> {
>     public async ValueTask DisposeAsync()
>     {
>         await FlushAsync();     // e.g. flush buffers asynchronously
>     }
> }
> ```

---

## 5. Add-on: The Full Dispose Pattern (know it, rarely write it)

The simple `Dispose()` above is enough when your class **only holds other disposable objects** (like a `SqlConnection`). The **full pattern** exists for classes that **directly own raw unmanaged resources** or that are meant to be **inherited**.

```csharp
public class MyResource : IDisposable
{
    private bool _disposed;

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this);       // no need for the finalizer now
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;

        if (disposing)
        {
            // Called from Dispose(): safe to dispose MANAGED disposable fields here
            // e.g. _connection.Dispose();
        }

        // Always: release UNMANAGED resources (raw handles) here
        _disposed = true;
    }

    ~MyResource()                         // finalizer: safety net if Dispose was never called
    {
        Dispose(disposing: false);
    }
}
```

| Piece | Purpose |
|---|---|
| `Dispose()` | Public entry point; calls `Dispose(true)` and suppresses the finalizer |
| `Dispose(bool disposing)` | Does the real work; `true` = called by you, `false` = called by the finalizer |
| **Finalizer** (`~MyResource`) | Last-resort cleanup if the caller forgot; runs at an unpredictable time |
| `GC.SuppressFinalize(this)` | Tells the GC the finalizer isn't needed because cleanup already happened |

> [!tip] When to use which
> - Class owns **only managed disposables** (e.g. a `SqlConnection` field): **simple `Dispose()`**, no finalizer. (Seal the class if it isn't meant to be inherited.)
> - Class owns **raw native handles**: prefer wrapping them in a **`SafeHandle`** instead of writing a finalizer yourself.
> - Class is a **base class** others will inherit: use the `protected virtual Dispose(bool)` pattern.
> - **Don't add a finalizer "just in case"**: it adds cost and complexity.

---

## 6. Add-on: Ownership Rule (who disposes what)

> [!info] Remember
> **Whoever creates it, disposes it.** If your class **creates** the `SqlConnection`, your class disposes it. If something is **handed to you** (injected, passed as a parameter), it is usually **not yours** to dispose.

- **Dependency injection:** the DI container disposes the services **it** created. Don't dispose injected services yourself.
- **`HttpClient`** implements `IDisposable`, but it is meant to be **reused** (or created via `IHttpClientFactory`), not created and disposed per request.
- If your class **has a disposable field**, your class should **also implement `IDisposable`** and dispose that field (this is the `MyResource` example).

---

## 7. Pitfalls

> [!warning] Watch out
> - **Forgetting `using`** on a disposable: leaks connections/handles/locks.
> - **Calling `Dispose()` at the end of a method** without `try/finally`: skipped if an exception occurs. Use `using`.
> - **Assuming the GC will "handle it"**: the GC frees memory, not connections or file locks, and not on your schedule.
> - **Name typos in the `_disposed` flag** (the lesson snippet) or never assigning the resource.
> - **Using an object after disposal:** throws `ObjectDisposedException`. Don't return a disposed object from a `using` block (e.g. returning a lazy `IEnumerable` or a `Stream` that depends on a disposed connection).
> - **Disposing something you don't own** (injected services) or **disposing twice** without the guard.
> - **`using` on an `IAsyncDisposable`-only type** won't compile: use `await using`.
> - **Holding resources too long:** keep `using` scopes **short**, open late and release early (especially connections in web apps).
> - **Adding a finalizer unnecessarily.**

---

## 8. Interview Section

### 8.1 Main question: "What is the Dispose pattern? What is `IDisposable` and what does `using` do?"

> [!quote] Say this (45-60 sec answer)
> "The garbage collector only reclaims **memory**, and it does it **non-deterministically**. It doesn't promptly release things like database connections, file handles or network connections, and it doesn't call `Dispose` for you. So types that hold those resources implement **`IDisposable`**, which has a single `Dispose()` method that releases them. A good `Dispose` is idempotent, usually guarded by a `_disposed` flag.
>
> The **`using` statement** is a language feature that guarantees `Dispose` gets called. It's syntactic sugar for **`try` / `finally`**, so the resource is released at the end of the block **even if an exception occurs**. There's also the `using var` declaration form, which disposes at the end of the enclosing scope, though I prefer the block form so it's explicit when the resource goes away.
>
> For async cleanup there's **`IAsyncDisposable`** with `DisposeAsync()` returning a `ValueTask`, used with **`await using`**. And the rule of ownership: whoever creates the object disposes it. For the full pattern with a finalizer and `GC.SuppressFinalize`, I only need that when a class directly owns raw unmanaged resources or is a base class."

### 8.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is the difference between managed and unmanaged resources?
> Managed resources are .NET objects whose **memory** the garbage collector reclaims. Unmanaged resources are things outside the GC's control (file handles, network and database connections, native memory) that must be released explicitly.

> [!question]- Does the garbage collector call `Dispose`?
> No. It reclaims memory. A finalizer, if the type has one, may run later as a safety net, but you can't rely on when or whether, so always dispose explicitly (ideally with `using`).

> [!question]- Why do database connections need to be disposed promptly?
> Connections are limited (the default pool size for `SqlConnection` is 100). If connections aren't returned, new requests fail or hang, and in web apps that happens quickly under load.

> [!question]- What does `using` compile to?
> A `try` / `finally` where the `finally` calls `Dispose()`. No `catch`, so exceptions still propagate.

> [!question]- Why is `using` better than calling `Dispose()` at the end of the method?
> If an exception is thrown earlier, the `Dispose()` call at the bottom is never reached. `using` puts it in a `finally`, which runs regardless.

> [!question]- `using` block vs `using var`?
> The block disposes at the end of the block, explicit and early. `using var` disposes at the end of the enclosing scope, with less nesting. Pick the block when you want the resource gone as soon as you're finished.

> [!question]- Why do we keep a `_disposed` flag?
> So `Dispose()` is safe to call multiple times (idempotent) and so other methods can throw `ObjectDisposedException` after disposal.

> [!question]- What is `IAsyncDisposable` and when do you use `await using`?
> An interface with `DisposeAsync()` returning a `ValueTask`, for resources whose cleanup involves async I/O. Use `await using` in async methods when the resource supports it.

> [!question]- What is a finalizer and when do you need one?
> A `~ClassName()` method the GC calls before reclaiming an object, as a last-resort cleanup. You only need one if the class directly owns raw unmanaged resources, and even then `SafeHandle` is usually the better choice. Normal classes holding other disposables don't need it.

> [!question]- What does `GC.SuppressFinalize(this)` do?
> Tells the GC not to run the object's finalizer, because `Dispose()` already did the cleanup. It avoids unnecessary finalization cost.

> [!question]- Who is responsible for disposing an object?
> The one who creates/owns it. If your class creates a `SqlConnection`, it disposes it. Injected dependencies are owned by the DI container, so you don't dispose them.

> [!question]- Is `HttpClient` disposed with `using` on every request?
> No. Although it implements `IDisposable`, it's designed to be reused (or provided by `IHttpClientFactory`). Creating and disposing it per request can exhaust sockets.

> [!question]- Does `using` handle exceptions thrown by `Dispose` itself?
> No. If `Dispose()` throws, that exception propagates (and can hide an earlier one). That's why `Dispose` implementations should avoid throwing.

### 8.3 Self-test (cover the answers)

- [ ] Explain what the GC does and does not clean up.
- [ ] Name four kinds of unmanaged resources and three types that implement `IDisposable`.
- [ ] Write a minimal `IDisposable` class with a `SqlConnection` field and a `_disposed` guard.
- [ ] Write the `try` / `finally` that `using` expands to.
- [ ] Why does `Dispose()` at the bottom of a method fail to protect you, and how does `using` fix it?
- [ ] `using` block vs `using var`: when does each dispose?
- [ ] What does `await using` need, and what does `DisposeAsync` return?
- [ ] State the ownership rule with one example.
- [ ] When do you need the full pattern (`Dispose(bool)`, finalizer, `SuppressFinalize`)?

---

## 9. Quick Summary

```
GC               reclaims MEMORY, eventually | does NOT release connections/files/handles | does NOT call Dispose
UNMANAGED        file handles, network + DB connections, native memory
IDISPOSABLE      one method: void Dispose() | idempotent (_disposed flag) | dispose what you own
USING            try/finally sugar | Dispose runs even on exception/return/break | no catch
USING FORMS      block: disposes at end of block (explicit) | using var: end of enclosing scope
ASYNC            IAsyncDisposable.DisposeAsync() returns ValueTask | await using | rule: async method + disposable = await using
FULL PATTERN     Dispose(bool) + finalizer + GC.SuppressFinalize | only for raw unmanaged handles or base classes
OWNERSHIP        whoever creates it, disposes it | DI container owns injected services | HttpClient: reuse
```

---

## 10. Related Notes
- [[README - Libraries and Advanced Topics Overview]]
- [[README - C# Notes Index]]
- [[CSharp - Asynchronous Programming]]
- [[CSharp - Collections Overview]]
- [[C# - Garbage Collection]]
- [[C# - Dependency Injection]]
- [[C# - Entity Framework Core]]
