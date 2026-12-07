---
title: C# - Asynchronous Programming (async, await, Task)
tags: [csharp, async, await, task, asynchronous, dotnet, interview]
aliases: [async await, Task and Task of T, async void, asynchronous programming, Task.Run, Task.Delay]
created: 2026-12-01
status: reviewed
---

# C# - Asynchronous Programming

> [!abstract] One-line summary
> `async` / `await` let a method **wait for slow work (usually I/O) without blocking a thread**. While it waits, the thread is freed to do other work, which keeps UIs responsive and lets servers handle more requests. The method returns a **`Task`** representing the work in progress.

Related: [[README - Libraries and Advanced Topics Overview]] | [[README - C# Notes Index]] | [[CSharp - Delegates and Lambda Expressions]]

> [!info] Language vs library
> `async` and `await` are **language features** (the compiler rewrites your method). `Task`, `Task<T>` and `HttpClient` are **library** types, and the thread pool is a **runtime** piece. See [[README - Libraries and Advanced Topics Overview]].

> [!info] How to read this note
> The core explanations and code from the lesson are kept in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Mental Model

> [!tip] The coffee shop analogy
> **Synchronous:** one barista takes your order, then **stands and stares at the machine** until your coffee is done before helping the next person.
> **Asynchronous:** the barista takes your order, **starts the machine, and serves the next customer** while it brews. When your coffee is ready, they hand it over.
> The barista = a **thread**. The brewing = the **I/O operation** (network, disk, database). `await` = "start it, and come back to me when it's done."

| | Synchronous (blocking) | Asynchronous (`await`) |
|---|---|---|
| While waiting | Thread **sits idle, blocked** | Thread is **released** to do other work |
| UI app | UI **freezes** | UI stays **responsive** |
| Web server | One thread tied up per waiting request | Thread can serve **other requests** (scales better) |

---

## 1. Asynchronous Programming

Asynchronous programming is crucial for maintaining the **responsiveness and efficiency** of applications, especially in environments where tasks may be time-consuming or involve waiting for external resources. By allowing your application to perform other work while waiting for long-running operations to complete, you can improve both user experience and system performance.

Imagine if you went to google.com in your browser and the whole app locked up while you downloaded the data and rendered it. You wouldn't be using that browser for very long.

Async programming allows us to **free up resources (threads, usually)** while we wait for typically **I/O-bound operations** (like reading byte streams or waiting for a database to return with data) to complete.

> [!warning] Remember: async is NOT the same as multithreading
> - `async` does **not** create a new thread or run your code in parallel.
> - For I/O-bound work, there is often **no thread at all** while waiting: the operating system signals completion, and then the rest of your method continues.
> - Async is about **not blocking**. Parallelism (using several threads at once) is a different tool, mainly for CPU-bound work.

### 1.1 I/O-bound vs CPU-bound

|              | I/O-bound                             | CPU-bound                                            |
| ------------ | ------------------------------------- | ---------------------------------------------------- |
| Waiting on   | Disk, network, database, external API | Your own calculation (hashing, image processing)     |
| Best tool    | **`async` / `await`**                 | `Task.Run` (offload to thread pool) or parallel APIs |
| Thread usage | Free while waiting                    | Thread is genuinely busy computing                   |

### 1.2 Benefits

- **Improved User Experience:** keeps your application responsive by performing tasks in the background and avoiding freezing or blocking the user interface.
- **Efficient Resource Utilization:** better utilization of system resources by not blocking threads while waiting for operations to complete. In web frameworks like ASP.NET, this can free up a thread to handle another request while the current one is waiting for a response, and is a critical component of its ability to **scale**.

---

## 2. Overview of `async` / `await`

The `async` and `await` keywords in C# provide a simple way to write asynchronous code. They allow you to perform asynchronous operations **without explicitly managing threads or using callbacks**.
The `async` keyword declares a method as asynchronous, which means it can call and **wait on other asynchronous methods** (using `await`).

### 2.1 Example

A basic example demonstrating the use of `async` and `await`:

```csharp
public async Task<string> GetDataFromServerAsync()
{
    var client = new HttpClient();
    string result = await client.GetStringAsync("https://example.com");
    return result;
}
```

> [!note] Add-on: reading this example
> - `async` on the method lets you use `await` inside it.
> - Return type is `Task<string>`, but you write `return result;` (a `string`). The compiler wraps it into the task.
> - `await client.GetStringAsync(...)`: starts the request, **returns control to the caller** if it isn't finished, and **resumes right here** when the response arrives. `result` is the plain `string`, not a `Task`.
> - By convention, async methods are named with an **`Async` suffix** (`GetDataFromServerAsync`).

> [!warning] Add-on: don't create `HttpClient` per call
> `new HttpClient()` inside a method that is called often is a known anti-pattern (it can exhaust sockets). Reuse a single instance or use `IHttpClientFactory`. The lesson example is shortened for clarity.

### 2.2 What actually happens at an `await`

```mermaid
flowchart TD
    A["Caller calls GetDataFromServerAsync"] --> B["Method runs normally<br/>until the first await"]
    B --> C{"Is the operation<br/>already finished?"}
    C -- Yes --> D["Continue immediately<br/>no pause"]
    C -- No --> E["Method pauses<br/>returns an incomplete Task to the caller"]
    E --> F["Thread is free to do other work"]
    F --> G["I/O completes"]
    G --> H["Rest of the method resumes<br/>continuation"]
    H --> I["Task completes with the result"]
```

> [!info] Under the hood
> The compiler turns an `async` method into a **state machine**. Each `await` is a point where the method can pause and later resume from the same spot, with its local variables preserved.

---

## 3. `Task` and `Task<T>`

- **`Task`**: represents an **ongoing operation that does not return a value**. Used for methods that perform asynchronous operations but don't need to return a result.
- **`Task<T>`**: represents an **ongoing operation that returns a value of type `T`**. Used for methods that perform asynchronous operations and return a result.

| Return type | Meaning | Example |
|---|---|---|
| `Task` | Async work, **no result** | `public async Task SaveAsync()` |
| `Task<T>` | Async work that **produces a `T`** | `public async Task<string> GetNameAsync()` |
| `void` | Async, **no Task** (avoid except event handlers) | `public async void OnClick(...)` |
| `ValueTask` / `ValueTask<T>` | Lightweight alternative when results are often already available | Advanced, performance tuning |

> [!tip] Add-on: a `Task` is an object you can hold
> A `Task` is a **promise** of future completion. You can `await` it now, or store it and await later, or combine several:
> ```csharp
> Task<string> a = GetDataFromServerAsync();   // starts, doesn't wait
> Task<string> b = GetDataFromServerAsync();   // second request runs at the same time
> string[] both = await Task.WhenAll(a, b);    // wait for both
> ```
> - `Task.WhenAll(...)`: completes when **all** are done (run things concurrently).
> - `Task.WhenAny(...)`: completes when **the first** one finishes.
> - Awaiting inside a `foreach` runs the operations **one after another**. Start them first and `WhenAll` for concurrency.

---

## 4. Do's

### 4.1 Async All the Way Down

If a method calls asynchronous APIs, it should itself be declared as `async`. This ensures that the calling code can also take advantage of asynchronous operations. For most modern .NET code, this isn't too problematic.

```csharp
public async Task ProcessDataAsync()
{
    var data = await GetDataFromServerAsync();
    // Process data
}
```

That said, **don't declare EVERY method as `async`**. Only declare a method as `async` if it actually performs asynchronous operations. Declaring synchronous methods as `async` can lead to unnecessary overhead.

> [!note] Add-on: the chain
> `Controller (async) → Service (async) → Repository (async) → database call (async)`. If one link blocks (`.Result`), you lose the benefit for the whole chain.

### 4.2 Favor Async APIs

Use .NET's async APIs: prefer asynchronous methods provided by .NET over blocking calls. This helps in achieving better **scalability and responsiveness**.

Example: .NET provides an async version of delay, `Task.Delay`, that you should use instead of `Thread.Sleep`.

```csharp
// Bad
Thread.Sleep(1000);

// Good
await Task.Delay(1000);
```

Another example, deserializing JSON using `System.Text.Json`:

```csharp
// Not ideal
string json = File.ReadAllText("data.json");
var settings = JsonSerializer.Deserialize<Settings>(json);

// Good
using Stream jsonStream = File.OpenRead("data.json");
var settings = await JsonSerializer.DeserializeAsync<Settings>(jsonStream);
```

> [!info] Add-on: why `Thread.Sleep` is bad here
> `Thread.Sleep(1000)` **blocks the thread** for a second doing nothing. `await Task.Delay(1000)` **releases the thread** and resumes after a second.
>
> Many I/O APIs come in pairs, a blocking one and an `...Async` one (`ReadAllText` / `ReadAllTextAsync`, `Read` / `ReadAsync`). Prefer the `Async` one inside async code.

---

## 5. Don'ts

### 5.1 Don't Use `.Result` or `.Wait()`

**Avoid synchronous blocking:** using `.Result` or `.Wait()` on a task can lead to **deadlocks**, especially in older .NET applications with a synchronization context. (You don't need to understand synchronization context deeply yet, just know to avoid `.Result` and `.Wait()`.)

```csharp
// Problematic code
var result = GetDataFromServerAsync().Result; // Can cause deadlocks
```

> [!warning] Add-on: why it deadlocks (simple version)
> In apps with a **synchronization context** (classic ASP.NET, WinForms, WPF), the `await` wants to resume on the original context's thread. But `.Result` is **blocking that same thread** waiting for the task. Each waits for the other forever: **deadlock**.
>
> Modern ASP.NET Core has no such context, so the exact deadlock is less likely, but blocking still **wastes a thread** (and can starve the thread pool under load). The rule stays: **`await` instead**.
>
> ```csharp
> var result = await GetDataFromServerAsync();   // correct
> ```
> Related: `.GetAwaiter().GetResult()` is also blocking. Same advice.

### 5.2 Don't Declare Every Method as `async`

**Avoid overusing async:** only declare a method as `async` if it actually performs asynchronous operations. Declaring synchronous methods as `async` can lead to unnecessary overhead.

> [!tip] Add-on: when you can skip `async`
> If a method just **passes through** another task and does nothing after it, you can return the task directly (called eliding):
> ```csharp
> public Task<string> GetDataAsync() => client.GetStringAsync(url);   // no async/await needed
> ```
> Keep `async`/`await` if you have `try/catch`, `using`, or work **after** the await, otherwise exceptions and disposal can behave differently.

### 5.3 Avoid `async void`

**Use `async Task` instead:** `async void` methods are intended for legacy **event handlers** and should not be used for other methods. They do not return a `Task` and are harder to manage and test.

```csharp
// This is about the only time you'll see async void
public async void HandleButtonClick(object sender, EventArgs e)
{
  // Async code
}
```

> [!quote] 🌶️🌶️🌶️ Author's opinion
> Every time someone writes `async void` outside the context of an event handler, Jon Skeet himself summons tainted souls into the realm of the living. If you write `async void` you are giving in to Them and their blasphemous ways which doom us all to inhuman toil for the One whose Name cannot be expressed in the Basic Multilingual Plane, he comes.

> [!warning] Add-on: the real reasons to avoid `async void`
> - **Can't be awaited:** the caller has no `Task` to wait on, so it can't know when the work finishes.
> - **Exceptions can't be caught** by the caller's `try/catch`. They are raised on the context and can **crash the process**.
> - **Hard to unit test.**
> - Event handlers are the exception because the event signature requires `void`.

### 5.4 Don't Wrap Synchronous Methods with `Task.Start` / `Task.Run`

**Avoid wrapping synchronous code:** wrapping synchronous methods in `Task.Start` (or `Task.Run`) is not an effective way to achieve asynchronous behavior and can lead to inefficiencies. Remember, async all the way down!

```csharp
// Problematic code
Task.Run(() => SynchronousMethod()); // Inefficient and incorrect
```

> [!note] Add-on: the nuance
> Wrapping blocking I/O in `Task.Run` doesn't free a thread, it just **moves the blocking to another thread-pool thread**. In a web server that gives no scalability benefit. The fix is a **truly async API** (`ReadAsync`, `GetStringAsync`).
>
> `Task.Run` is legitimate for **CPU-bound** work in UI apps, to keep the UI thread free:
> ```csharp
> var hash = await Task.Run(() => ComputeExpensiveHash(data));   // heavy CPU, off the UI thread
> ```
> Also, the lesson text says `Task.Start` while the code shows `Task.Run`; the same advice applies to both.

---

## 6. Add-on: Essentials the Lesson Doesn't Cover Yet

### 6.1 Exceptions with `await`
`await` rethrows the task's exception at the `await` line, so normal `try/catch` works:

```csharp
try
{
    var data = await GetDataFromServerAsync();
}
catch (HttpRequestException ex)
{
    // handle failed request
}
```

### 6.2 Cancellation
Long operations should accept a **`CancellationToken`** so callers can cancel them:

```csharp
public async Task<string> GetDataAsync(CancellationToken cancellationToken)
{
    return await client.GetStringAsync(url, cancellationToken);
}
```

### 6.3 Fire-and-forget
Calling an async method **without awaiting** it means errors are silently lost and you can't know when it finishes. Avoid it unless you handle exceptions deliberately.

### 6.4 `ConfigureAwait(false)`
In **library code** it's common to write `await x.ConfigureAwait(false);` to avoid resuming on the original context. Not needed in ASP.NET Core application code.

### 6.5 `async` in other places
Lambdas can be async too: `Func<Task> work = async () => { await Task.Delay(100); };`. And you can iterate async streams with `await foreach` over `IAsyncEnumerable<T>`.

---

## 7. Pitfalls Summary

> [!warning] Watch out
> - **`.Result` / `.Wait()` / `.GetAwaiter().GetResult()`** block and can deadlock. Use `await`.
> - **`async void`** outside event handlers: can't await, can't catch exceptions.
> - **`Thread.Sleep`** in async code blocks. Use `await Task.Delay`.
> - **`Task.Run` around blocking I/O** just moves the blocking. Use real async APIs.
> - **Forgetting to `await`** a task: the code continues without waiting, and exceptions are lost.
> - **Sequential awaits in a loop** run one at a time. Use `Task.WhenAll` for concurrency.
> - **Async everywhere "just in case":** adds overhead for no benefit. Only `async` when you `await`.
> - **Creating `HttpClient` repeatedly** can exhaust sockets.
> - **No cancellation support** on long operations.

---

## 8. Interview Section

### 8.1 Main question: "What are async and await? Why use them?"

> [!quote] Say this (45-60 sec answer)
> "`async` and `await` are C# language features that let me write asynchronous code that reads like synchronous code. An `async` method can `await` a `Task`. When it hits an `await` on work that isn't finished, it **returns control to the caller and releases the thread**, then **resumes later** when the operation completes. The compiler turns the method into a state machine to do this.
>
> It's mainly for **I/O-bound** work: file, network, database. That keeps UIs responsive and, in a web server like ASP.NET, frees threads to handle other requests, which is how it scales. It's **not** the same as multithreading: `async` doesn't start a new thread by itself.
>
> The rules I follow: go async all the way, use the `Async` APIs instead of blocking ones, return `Task` or `Task<T>` rather than `async void` except for event handlers, never block with `.Result` or `.Wait()` because that can deadlock, and don't wrap synchronous I/O in `Task.Run` to fake it."

### 8.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What does the `async` keyword actually do?
> It enables `await` inside the method and tells the compiler to rewrite the method as a state machine that returns a `Task`. It does not create a thread or make the method run in the background by itself.

> [!question]- `Task` vs `Task<T>`?
> `Task` represents an ongoing operation with no result. `Task<T>` represents one that will produce a value of type `T`.

> [!question]- Is async the same as multithreading?
> No. Async is about not blocking while waiting (especially for I/O), often without any dedicated thread. Multithreading runs work on several threads at once, mainly for CPU-bound work.

> [!question]- What happens when execution reaches an `await`?
> If the awaited task is already complete, execution continues immediately. Otherwise the method pauses, an incomplete `Task` is returned to the caller, the thread is freed, and the rest of the method (the continuation) runs when the task completes.

> [!question]- Why avoid `.Result` and `.Wait()`?
> They block the calling thread. In contexts with a synchronization context (UI apps, classic ASP.NET), that can deadlock because the continuation needs the blocked thread. Even without a deadlock, blocking wastes a thread and hurts scalability.

> [!question]- Why avoid `async void`?
> The caller can't await it or catch its exceptions (they can crash the process), and it's hard to test. It's only acceptable for event handlers, where the signature requires `void`.

> [!question]- When is `Task.Run` appropriate?
> For CPU-bound work you want off the current thread (e.g. keeping a UI responsive). It is not appropriate for wrapping blocking I/O to make it "async", since that just shifts the blocking to another thread.

> [!question]- `Thread.Sleep` vs `Task.Delay`?
> `Thread.Sleep` blocks the thread. `await Task.Delay` releases the thread and resumes after the delay.

> [!question]- How do you run multiple async operations concurrently?
> Start the tasks without awaiting them one by one, then `await Task.WhenAll(...)`. Awaiting each in sequence runs them one after another.

> [!question]- Should every method be `async`?
> No. Only methods that use `await`. If a method simply returns another task, it can return it directly without `async`. Unnecessary `async` adds state-machine overhead.

> [!question]- What is "async all the way"?
> If you call async APIs, make your method async and let callers await it too, up the whole call chain, instead of blocking somewhere in the middle.

> [!question]- Why does async help web server scalability?
> While a request waits on I/O, its thread returns to the pool and can serve other requests, so the same number of threads handles many more concurrent requests.

### 8.3 Self-test (cover the answers)

- [ ] Explain async in your own words with the coffee shop analogy.
- [ ] Is `async` the same as creating a new thread? Why not?
- [ ] What do `Task` and `Task<T>` represent? What does `await` give you from a `Task<string>`?
- [ ] List the three "don'ts" with the reason for each.
- [ ] Why is `Thread.Sleep` bad in async code, and what replaces it?
- [ ] When is `async void` acceptable?
- [ ] How do you make two async calls run concurrently?
- [ ] What is the difference between I/O-bound and CPU-bound work, and which tool fits each?

---

## 9. Quick Summary

```
ASYNC/AWAIT   language features | async enables await | compiler builds a state machine | returns Task
GOAL          don't block threads while waiting for I/O (UI responsive, servers scale)
NOT           multithreading by itself | not for speeding up CPU work

TASK          Task = no result | Task<T> = result of type T | await unwraps to T
RETURN TYPES  Task / Task<T> (use these) | async void (event handlers ONLY) | ValueTask (advanced)

DO            async all the way | use Async APIs | await Task.Delay | Task.WhenAll for concurrency | CancellationToken
DON'T         .Result / .Wait() (deadlock, blocking) | async on every method | async void | Task.Run around sync I/O
NAMING        Async suffix: GetDataFromServerAsync
```

---

## 10. Related Notes
- [[README - Libraries and Advanced Topics Overview]]
- [[README - C# Notes Index]]
- [[CSharp - Delegates and Lambda Expressions]]
- [[CSharp - Collections Overview]]
- [[C# - Threading and Parallelism]]
- [[C# - HttpClient]]
- [[C# - System.Text.Json]]
