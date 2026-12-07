---
title: C# - Unmanaged Resources and Why Dispose Exists
tags: [csharp, unmanaged-resources, garbage-collector, finalizer, safehandle, idisposable, dispose, interview]
aliases: [Unmanaged resources, Managed vs unmanaged, Why Dispose, Finalizer, SafeHandle, Deterministic cleanup]
created: 2026-12-01
status: reviewed
---

# C# - Unmanaged Resources and Why Dispose Exists

> [!abstract] One-line summary
> A **managed object** (like `FileStream`) lives on the managed heap and the **GC reclaims its memory**. But it may **hold an operating-system resource** (a file handle) that the GC **doesn't manage directly**. Reclaiming the memory is **not** the same as releasing that resource, so .NET gives us **`IDisposable`** (and `using`) for **deterministic cleanup**, with a **finalizer** / **`SafeHandle`** as the safety net.

> [!info] Where this note fits
> This is the **"why"** (concepts: managed vs unmanaged, what the GC does and doesn't do).
> The **"how"** (implementing `IDisposable`, `using`, `await using`, the full pattern) is in [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]. Read this one first, then that one.

> [!info] How to read this note
> The explanations and code follow your source in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Analogy** are extras for understanding and interviews.

---

## 0. Mental Model

> [!tip] Analogy: the hotel room key
> The **GC** is the hotel cleaning crew that **eventually** tidies up abandoned rooms (memory). But the **room itself** (an OS resource, like a file handle) stays **booked in your name** until you **check out**. If guests just walk away without checking out, the hotel runs out of rooms, even though there's plenty of *space*.
> `Dispose()` = **checking out right now**. `using` = **a guarantee you check out** when you leave.

```mermaid
flowchart LR
    V["Your variable<br/>stream"] --> O["FileStream object<br/>managed heap<br/>GC reclaims this MEMORY"]
    O --> S["SafeFileHandle<br/>wrapper around the handle"]
    S --> H["OS file handle<br/>NOT managed by the GC<br/>must be released"]
```

| | Managed resource | Unmanaged resource |
|---|---|---|
| Example | A `User` object, a `string`, a `List<T>` | OS file handle, network socket, native memory |
| Who manages it | The **.NET runtime / GC** | The **operating system** (or native code) |
| Cleanup | Automatic, **eventually** (GC decides when) | **Explicit**, you decide when (`Dispose`) |
| Risk if ignored | Memory held a bit longer | **Handles exhausted, files locked, connections stuck** |

---

## 1. First, What Does "Managed" Mean in .NET?

In .NET, an **unmanaged resource** is a resource that the .NET runtime's **Garbage Collector (GC) does not directly manage**.

To understand this properly, we need to distinguish between **managed memory** and **operating-system resources**.

When you create an object in C#:

```csharp
var user = new User();
```

- The object is typically allocated on the **managed heap**.
- The .NET runtime's **Garbage Collector manages the memory** occupied by this object.

For example:

```csharp
public void CreateUser()
{
    var user = new User();
}
```

After `CreateUser()` finishes, if **nothing references** the `user` object, it becomes **eligible for garbage collection**. The GC can **eventually reclaim its memory**.

This is a **managed resource**: memory whose allocation and reclamation are managed by the .NET runtime.

> [!note] Add-on: "eligible" is earlier than you think
> In optimized (Release) builds, the runtime can treat an object as unreachable **right after its last use**, not just at the end of the method. Either way, **when** the memory is actually reclaimed is up to the GC, not your code.

---

## 2. What Are Unmanaged Resources?

Imagine your application wants to work with a file:

```csharp
var file = new FileStream("data.txt", FileMode.Open);
```

There are actually **two different things** involved here:

1. **Managed object:** `FileStream`. A .NET object allocated on the managed heap. The GC manages its memory.
2. **Unmanaged resource:** the **operating system file handle**. An OS resource used to access the actual file. The GC does **not directly manage its lifetime**.

This distinction is important.

`FileStream` is a managed object, but it internally uses an operating-system resource: a **file handle**.

The GC knows how to reclaim the memory occupied by `FileStream`, but **simply reclaiming that memory is not the same as immediately releasing the OS file handle.**

### 2.1 Other examples of unmanaged resources

- File handles.
- Network sockets.
- Database connection handles (underlying native resources).
- Operating-system handles.
- Native memory allocated outside the managed heap.
- Graphics resources such as certain native drawing handles.

> [!info] Remember: the pattern behind all of these
> A **small managed object** (a wrapper) **owns something bigger outside .NET's control**. The wrapper is cheap for the GC; the thing it owns is **scarce** (limited handles, limited connections, locked files).

> [!note] Add-on: it's the *wrapper* you dispose
> You almost never touch raw handles. You dispose the **wrapper type** (`FileStream`, `SqlConnection`, `Socket`, `HttpResponseMessage`), and it releases what it owns. Any type implementing `IDisposable` is signaling "I own something that needs releasing".

---

## 3. Why Is This a Problem?

Say you write:

```csharp
public void ReadFile()
{
    var stream = new FileStream("data.txt", FileMode.Open);

    // Read file
}
```

When the method finishes, the local variable `stream` goes out of scope.

But here's the important part:

> [!warning] Going out of scope does NOT mean the object is destroyed
> The GC decides **when** to collect unreachable objects. Until cleanup happens, the underlying OS file handle **might remain open**.

That can cause problems:

- **Too many open file handles.**
- **Files remaining locked.**
- **Exhaustion of operating-system resources.**
- **Unnecessary resource consumption.**

Unlike managed memory, these OS resources are **limited** and often need **deterministic cleanup**.

> [!info] Add-on: the key insight, the GC watches *memory*, not handles
> The GC runs when **memory** is under pressure. It has **no idea** you're running low on **file handles or connections**. So you can have **plenty of free memory**, no GC happening, and still hit "too many open files" or "cannot open another connection". That is exactly why you can't rely on the GC for these.

> [!note] Add-on: what "might remain open" really means
> `FileStream` is wrapped by a `SafeFileHandle`, which **does** have a finalizer, so the handle is **eventually** closed after the GC finalizes it. The problem is the **delay and unpredictability**: in the meantime the file stays locked and the handle count stays high. Other types are worse: a `StreamWriter` has **no finalizer**, so unflushed buffered text may **never be written** if you forget to dispose it.

### 3.1 Deterministic vs non-deterministic cleanup

| | Non-deterministic (GC / finalizer) | Deterministic (`Dispose` / `using`) |
|---|---|---|
| **When** it happens | Whenever the GC gets to it | **Exactly when you say** (end of `using`) |
| **Predictable?** | No | **Yes** |
| **Good for** | Memory | **Scarce resources** (handles, connections, locks) |

---

## 4. How Does .NET Handle Unmanaged Resources?

.NET provides a mechanism called **`IDisposable`**. It defines one method:

```csharp
public interface IDisposable
{
    void Dispose();
}
```

A class implements this interface when it provides a **cleanup operation**. For example, `FileStream` implements `IDisposable`.

You can explicitly release its resources:

```csharp
var stream = new FileStream("data.txt", FileMode.Open);

stream.Dispose();
```

Calling `Dispose()` tells the object: **"I'm finished using you. Release the resources you own."**

But manually calling `Dispose()` can be **forgotten**, especially when **exceptions occur**.

That's why C# provides the **`using`** statement:

```csharp
using (var stream = new FileStream("data.txt", FileMode.Open))
{
    // Read file
}

// Dispose() is automatically called here.
```

Or the shorter syntax:

```csharp
using var stream = new FileStream("data.txt", FileMode.Open);

// Read file

// Dispose() is called when the containing scope exits.
```

This is **deterministic cleanup**: you know **when** the resource is released.

> [!note] Add-on: what happens in the problem scenario now
> ```csharp
> public void ReadFile()
> {
>     using var stream = new FileStream("data.txt", FileMode.Open);
>     // Read file
> }   // handle released here, not "sometime later"
> ```
> Same method as section 3, but the file handle is released **at a known point**, even if reading throws an exception (`using` is `try` / `finally`).
>
> More detail, including the `try`/`finally` expansion, `using` block vs declaration, and `await using`, is in [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]].

---

## 5. What Does the GC Do If We Forget `Dispose()`?

.NET also provides a mechanism called a **finalizer**.

A finalizer allows an object to perform cleanup **when the GC determines that the object is eligible for collection**.

```csharp
public class MyResource
{
    ~MyResource()
    {
        // Cleanup logic
    }
}
```

However, finalizers have **limitations**:

- You **don't know exactly when** they will execute.
- They introduce **additional GC overhead**.
- Cleanup may be **delayed**.
- They are **not a replacement for `Dispose()`**.

For this reason, classes that **directly own unmanaged resources** generally use the **Dispose pattern** and may also use a **finalizer as a fallback**.

In practice, .NET provides **`SafeHandle`** to help manage native operating-system handles safely.

> [!note] Add-on: why finalizers are costly and unreliable
> - An object with a finalizer can't be freed in the first GC pass. It's put on a **finalization queue**, its finalizer runs on a **separate finalizer thread**, and only a **later GC** reclaims the memory. So it **lives longer** and costs more.
> - The finalizer may run **seconds or minutes later**, or **not at all** (in modern .NET, finalizers are **not guaranteed to run when the process exits**).
> - Finalizers run on a different thread, and other objects they touch may already be finalized, so they must be written very carefully. **Don't touch other managed objects** in a finalizer.
> - That's why the safe approach is: **`Dispose()` is the primary cleanup; the finalizer is only a backup.**

> [!note] Add-on: the example is intentionally minimal
> The `MyResource` above shows only the finalizer syntax. A real class that directly owned an unmanaged resource would **also implement `IDisposable`**, have `Dispose()` do the cleanup, and call **`GC.SuppressFinalize(this)`** so the finalizer isn't run needlessly. See section 5 of [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]].

### 5.1 `SafeHandle`: the modern way to own a native handle

Instead of holding a raw handle (`IntPtr`) and writing your own finalizer, you wrap the handle in a **`SafeHandle`** subclass.

| | Raw `IntPtr` + your own finalizer | `SafeHandle` |
|---|---|---|
| Who writes the finalizer logic | **You** (easy to get wrong) | **`SafeHandle`** (already done for you) |
| Handle leaks if finalizer is skipped/crashes | More likely | Designed to be much safer (critical finalizer, reference counting) |
| Typical use | Rare, advanced | What .NET types use (e.g. `FileStream` uses `SafeFileHandle`) |

> [!tip] Rule of thumb
> - You hold only **other disposable objects** (like a `FileStream` or `SqlConnection` field)? Implement a simple `Dispose()` that disposes them. **No finalizer.**
> - You must hold a **raw native handle**? Wrap it in a **`SafeHandle`** rather than writing a finalizer yourself.
> - Almost nobody should write a finalizer by hand.

---

## 6. Putting It Together: The Whole Story

```mermaid
flowchart TD
    A["You create a FileStream"] --> B["Managed object on heap<br/>plus an OS file handle"]
    B --> C{"Did you call Dispose<br/>or use using?"}
    C -- Yes --> D["Handle released NOW<br/>deterministic"]
    C -- No --> E["Object becomes unreachable"]
    E --> F["GC eventually finalizes it<br/>handle released LATE, unpredictable"]
    D --> G["GC later reclaims the memory"]
    F --> G
```

| Step | What happens |
|---|---|
| 1 | Object + OS resource are created together |
| 2 | **You** release the resource with `Dispose()` / `using` (**preferred**) |
| 3 | If you forget, a **finalizer** (if the type has one) may release it **later** |
| 4 | The **GC** reclaims the **memory** at some point, always separately from the resource |

---

## 7. Pitfalls

> [!warning] Watch out
> - **Thinking "out of scope = cleaned up".** It only means the memory *can* be collected.
> - **Relying on the GC/finalizer** for handles, connections and locks.
> - **Forgetting to dispose on the exception path.** Use `using`, not a `Dispose()` call at the end.
> - **Assuming plenty of free memory means you're safe.** Handles and connections are limited independently of memory.
> - **Writing your own finalizer** when `SafeHandle` or a plain `Dispose()` would do.
> - **Touching other managed objects inside a finalizer.**
> - **Skipping dispose on writers/streams** that buffer data: you can lose unflushed data.

---

## 8. Interview Section

### 8.1 Main question: "What are unmanaged resources, and why do we need `Dispose` if there's a garbage collector?"

> [!quote] Say this (45-60 sec answer)
> "The garbage collector only manages **memory** on the managed heap. An **unmanaged resource** is something outside its control, like an OS file handle, a network socket, a database connection or native memory. A type such as `FileStream` is a managed object, but it **owns** a file handle. When the object's memory is reclaimed is up to the GC and is non-deterministic, and the GC runs on **memory** pressure, so it won't react when you're running out of **handles or connections**. That leads to locked files and exhausted resources.
>
> So .NET provides **`IDisposable`** for **deterministic cleanup**: you call `Dispose()` when you're finished, and the `using` statement guarantees it, even if an exception occurs. As a fallback, a type can have a **finalizer**, but it runs at an unpredictable time, adds GC overhead, and isn't a replacement for `Dispose`. For native handles, .NET provides **`SafeHandle`**, so I rarely write finalizers myself."

### 8.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is a managed resource vs an unmanaged resource?
> A managed resource is memory allocated and reclaimed by the .NET runtime (objects on the managed heap). An unmanaged resource is something the GC doesn't directly manage, such as OS file handles, sockets, database connection handles and native memory.

> [!question]- If a variable goes out of scope, is the object destroyed?
> No. It only becomes eligible for garbage collection. The GC decides when to actually reclaim it, and any unmanaged resource it owns stays until it's disposed or finalized.

> [!question]- `FileStream` is a managed object. Why does it need disposing?
> Its memory is managed, but it holds an operating-system file handle. Reclaiming the memory isn't the same as releasing the handle, so the file may stay locked and handles may be exhausted until `Dispose()` runs.

> [!question]- Why doesn't the GC just clean up handles when they're scarce?
> The GC is triggered by memory pressure and doesn't track handle or connection counts. You can run out of handles while memory is plentiful.

> [!question]- What is deterministic cleanup?
> Cleanup that happens at a known, controlled point in your code (end of a `using` block) instead of whenever the GC decides.

> [!question]- What does `using` do?
> It guarantees `Dispose()` is called when the block or scope ends, even if an exception occurs. It compiles to a `try` / `finally`.

> [!question]- What is a finalizer and why isn't it enough?
> A `~ClassName()` method the GC calls when an object is being collected, as a fallback. It runs at an unpredictable time, adds GC overhead (the object survives an extra collection), may not run at process exit, and can't replace `Dispose()`.

> [!question]- What is `SafeHandle`?
> A .NET base class that safely wraps a native operating-system handle with built-in finalization and reference counting. Types like `FileStream` use `SafeFileHandle` internally, so you rarely need your own finalizer.

> [!question]- When would you write a finalizer yourself?
> Almost never. Only when a class directly owns a raw unmanaged resource and `SafeHandle` isn't an option. Even then you pair it with `Dispose()` and `GC.SuppressFinalize(this)`.

> [!question]- Can forgetting `Dispose()` lose data?
> Yes, for buffered writers. For example, a `StreamWriter` has no finalizer, so text still in its buffer may never be written if it isn't flushed or disposed.

### 8.3 Self-test (cover the answers)

- [ ] Explain managed vs unmanaged with the `FileStream` example (two things involved).
- [ ] List four unmanaged resources.
- [ ] Why does going out of scope not release a file handle?
- [ ] Why can handles run out even when memory is plentiful?
- [ ] What is deterministic cleanup, and which two C# features give it to you?
- [ ] Give three limitations of finalizers.
- [ ] What does `SafeHandle` give you that a raw `IntPtr` doesn't?
- [ ] When do you need a finalizer, and when only a plain `Dispose()`?

---

## 9. Quick Summary

```
MANAGED        objects on the managed heap | GC reclaims the MEMORY, eventually
UNMANAGED      OS handles, sockets, DB connection handles, native memory | GC does NOT directly manage

FILESTREAM     managed object (heap) + unmanaged OS file handle | freeing memory != releasing handle
PROBLEM        out of scope != destroyed | GC decides when | locked files, exhausted handles
KEY INSIGHT    GC reacts to MEMORY pressure, not handle/connection scarcity

FIX            IDisposable.Dispose() = deterministic cleanup | using = guaranteed (try/finally)
FALLBACK       finalizer ~Class(): late, unpredictable, extra GC cost, NOT a Dispose replacement
NATIVE HANDLES wrap in SafeHandle instead of writing finalizers
```

---

## 10. Related Notes
- [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]: the "how" (implementing `IDisposable`, `using`, `await using`, full pattern)
- [[CSharp - Asynchronous Programming]]
- [[CSharp - Collections Overview]]
- [[C# - Garbage Collection]]
