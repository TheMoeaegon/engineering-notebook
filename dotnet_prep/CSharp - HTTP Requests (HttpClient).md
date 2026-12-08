---
title: C# - HTTP Requests (HttpClient)
tags: [csharp, http, httpclient, httprequestmessage, httpresponsemessage, ihttpclientfactory, async, interview]
aliases: [HttpClient, HTTP requests, HttpRequestMessage, HttpResponseMessage, IHttpClientFactory, EnsureSuccessStatusCode]
created: 2026-12-01
status: reviewed
---

# C# - HTTP Requests (`HttpClient`)

> [!abstract] One-line summary
> **`HttpClient`** is the .NET class for **sending HTTP requests and receiving responses**. Every call is **asynchronous** (`await`), **responses don't throw on 4xx/5xx** (you check the status), and the **most important rule** is: **create it once and reuse it** (or use `IHttpClientFactory`), not one per request.

> [!info] Language vs runtime vs library
> `HttpClient` is a **library** type in `System.Net.Http` (Base Class Library). `async` / `await` are the language features you use with it.

Related: [[CSharp - Asynchronous Programming]] | [[CSharp - Streams (System.IO)]] | [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]] | [[CSharp - Unmanaged Resources and Why Dispose Exists]]

> [!info] How to read this note
> The core explanations and code from the lesson are kept in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Mental Model

> [!tip] Analogy: a courier company
> `HttpClient` is a **courier company** with a fleet of vans (the **connection pool**). You hand it envelopes (**`HttpRequestMessage`**) and it brings back replies (**`HttpResponseMessage`**).
> **Creating a new `HttpClient` per request** = founding a **brand-new courier company for every letter**, buying new vans each time and leaving old vans parked and unused. You run out of parking (sockets).
> **Reusing one** = one company, vans reused for every delivery.

```mermaid
flowchart LR
    A["Your code"] --> B["HttpRequestMessage<br/>method, URL, headers, body"]
    B --> C["HttpClient<br/>SendAsync"]
    C --> D["Server"]
    D --> E["HttpResponseMessage<br/>StatusCode, Headers, Content"]
    E --> A
```

---

## 1. Add-on: HTTP in 60 Seconds

| Method | Purpose | Typical `HttpClient` call |
|---|---|---|
| **GET** | Read data | `GetAsync`, `GetStringAsync`, `GetFromJsonAsync<T>` |
| **POST** | Create / submit data | `PostAsync`, `PostAsJsonAsync` |
| **PUT** | Replace / update a resource | `PutAsync`, `PutAsJsonAsync` |
| **PATCH** | Partially update | `PatchAsync` / `SendAsync` |
| **DELETE** | Remove | `DeleteAsync` |

| Status code range | Meaning |
|---|---|
| **2xx** | Success (200 OK, 201 Created, 204 No Content) |
| **3xx** | Redirect |
| **4xx** | **Client** error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found) |
| **5xx** | **Server** error (500, 503) |

A request has a **method**, a **URL**, **headers** (metadata such as `Authorization`, `Content-Type`) and optionally a **body**. A response has a **status code**, **headers** and a **body**.

---

## 2. `HttpClient` Basics

Making HTTP requests is a common and essential part of working with modern applications. In .NET, the `HttpClient` class is used to **send HTTP requests and receive HTTP responses**.

The `HttpClient` class is a **high-level abstraction** for making HTTP requests and receiving/processing HTTP responses.

### 2.1 `HttpRequestMessage`

Represents a **request message** to be sent to an HTTP server. You can configure the request's **method, headers, and content**.

```csharp
var request = new HttpRequestMessage(HttpMethod.Get, "https://microsoft.com");
var httpClient = new HttpClient();

var response = await httpClient.SendAsync(request);
```

> [!note] Add-on: `SendAsync` vs the shortcuts
> `SendAsync(request)` is the **general** method: you build the whole request yourself (any method, per-request headers, body). `GetAsync`, `PostAsync`, etc. are **shortcuts** for common cases (section 5). Use `HttpRequestMessage` when you need **per-request headers** or an unusual method.
>
> ```csharp
> var request = new HttpRequestMessage(HttpMethod.Get, url);
> request.Headers.Add("X-Correlation-Id", Guid.NewGuid().ToString());   // only this request
> using var response = await httpClient.SendAsync(request);
> ```

### 2.2 Default Headers

`HttpClient` lets you set headers that are added to **every request** it sends. They can be overridden or added to as needed.

```csharp
var httpClient = new HttpClient();
httpClient.DefaultRequestHeaders.Add("X-Secret-Header", "some_secret_value");

var request = new HttpRequestMessage(HttpMethod.Get, "https://yourfavoriteservice.com/some_secret_api");
```

> [!warning] Correction / precision
> The lesson says `HttpClient` "includes a set of default headers". More exactly, **`DefaultRequestHeaders` is a collection you fill in** (it starts essentially empty) and everything in it is sent with every request from that client. The example builds the `request` but doesn't send it; it would be sent with `await httpClient.SendAsync(request)`.

> [!tip] Add-on: when to use default vs per-request headers
> | | `DefaultRequestHeaders` | `request.Headers` |
> |---|---|---|
> | Applies to | **Every** request from this client | **One** request |
> | Good for | Constant values (API key, `User-Agent`, `Accept`) | Changing values (correlation ID, per-call token) |
> | Thread-safety | Set it **once at startup**, not while requests are running | Safe (the request belongs to you) |

### 2.3 Authorization

You can set the authorization header to include **tokens or credentials** for secured endpoints.

```csharp
var httpClient = new HttpClient();
httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "your_token_here");

var request = new HttpRequestMessage(HttpMethod.Get, "https://yourfavoriteservice.com/some_secret_api");
```

> [!note] Add-on
> - `AuthenticationHeaderValue` is in `System.Net.Http.Headers`.
> - A **Bearer** token is sent as `Authorization: Bearer <token>`.
> - Tokens **expire**. If the token changes over time, set it **per request** (`request.Headers.Authorization = ...`) instead of baking it into a long-lived shared client.
> - Never hard-code real secrets in source code; load them from configuration or a secrets store.

---

## 3. GET Requests

Use `HttpClient` to send **GET** requests to retrieve data from a server.

```csharp
var httpClient = new HttpClient();
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
var content = await response.Content.ReadAsStringAsync();
```

> [!info] Remember: two awaits
> `GetAsync` completes when the response **headers** (and by default the body) have arrived, giving you an `HttpResponseMessage`. Then `ReadAsStringAsync` reads the **body**. Both are asynchronous, so both are awaited. See [[CSharp - Asynchronous Programming]].

---

## 4. PUT / POST Requests

Use `HttpClient` to send **PUT** or **POST** requests to submit data to a server or update existing resources.

```csharp
var httpClient = new HttpClient();
var content = new StringContent("{\"title\": \"New Post\", \"body\": \"This is the body of the new post\"}", Encoding.UTF8, "application/json");
var response = await httpClient.PostAsync("https://jsonplaceholder.typicode.com/posts", content);
var responseContent = await response.Content.ReadAsStringAsync();
```

> [!note] Add-on: reading this example
> - `StringContent(text, encoding, mediaType)` is the **request body**. The `"application/json"` media type sets the `Content-Type` header so the server knows it's JSON.
> - The lesson shows a **POST**. A **PUT** is the same shape with `PutAsync` (usually to a URL that identifies the item, e.g. `.../posts/1`).

> [!tip] Add-on: let .NET do the JSON for you
> Hand-writing JSON strings is error-prone. The `System.Net.Http.Json` helpers serialize and deserialize automatically:
> ```csharp
> var newPost = new { title = "New Post", body = "This is the body of the new post" };
>
> var response = await httpClient.PostAsJsonAsync("https://jsonplaceholder.typicode.com/posts", newPost);
> var created = await response.Content.ReadFromJsonAsync<Post>();
>
> await httpClient.PutAsJsonAsync("https://jsonplaceholder.typicode.com/posts/1", newPost);
> await httpClient.DeleteAsync("https://jsonplaceholder.typicode.com/posts/1");
> ```
> These use `System.Text.Json` under the hood.

---

## 5. Common Methods and Properties on `HttpResponseMessage`

### 5.1 `Content` property

**`Content.ReadAsStringAsync()`**: reads the content of the HTTP response as a **string**.

```csharp
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
var content = await response.Content.ReadAsStringAsync();
```

**`Content.ReadFromJsonAsync<T>()`**: reads the content of the HTTP response and **deserializes** it to an object of type `T`.

```csharp
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
var content = await response.Content.ReadFromJsonAsync<Post>();
```

**`Content.ReadAsStreamAsync()`**: reads the content of the HTTP response as a **stream**.

```csharp
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
var content = await response.Content.ReadAsStreamAsync();
```

> [!warning] Correction: `ReadAsStreamAsync` and byte arrays
> The lesson says it reads "as a byte array or stream". `ReadAsStreamAsync` gives a **`Stream`** only. For a **byte array** use **`ReadAsByteArrayAsync()`**. A stream is the memory-friendly choice for large bodies: see [[CSharp - Streams (System.IO)]].

> [!note] Add-on: `ReadFromJsonAsync<T>` needs a using
> It lives in the `System.Net.Http.Json` namespace (included in modern .NET). Add `using System.Net.Http.Json;`.

| Method | Returns | Use when |
|---|---|---|
| `ReadAsStringAsync()` | `string` | Small text/JSON, quick look |
| `ReadFromJsonAsync<T>()` | `T` | You want a **typed object** from JSON |
| `ReadAsStreamAsync()` | `Stream` | **Large** bodies, files, streaming |
| `ReadAsByteArrayAsync()` | `byte[]` | Binary data that fits in memory |

### 5.2 `IsSuccessStatusCode`

Checks if the HTTP response status code indicates **success (status codes 200-299)**.

```csharp
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
if (response.IsSuccessStatusCode)
{
    var content = await response.Content.ReadAsStringAsync();
}
```

> [!warning] Correction: it belongs to the response, not `Content`
> The lesson lists it under "Content". It is a property of **`HttpResponseMessage`** itself (`response.IsSuccessStatusCode`), as the code correctly shows. Also available: `response.StatusCode` (e.g. `HttpStatusCode.NotFound`) when you need the exact code.

### 5.3 `EnsureSuccessStatusCode()`

This **throws an exception** if the response status code does not indicate success.

```csharp
var response = await httpClient.GetAsync("https://jsonplaceholder.typicode.com/posts/1");
response.EnsureSuccessStatusCode();
var content = await response.Content.ReadAsStringAsync();
```

> [!quote] 🌶️🌶️🌶️ Author's opinion
> The author avoids using this method in most cases, unless the process is some kind of **self-healing service where the request will be retried again**. Most of the time, they just check `IsSuccessStatusCode` and **handle the error case explicitly**.

> [!info] Remember: HTTP errors don't throw by themselves
> By default **`HttpClient` does NOT throw for 404, 500 and other error statuses.** You get a normal `HttpResponseMessage` with that status. Without `EnsureSuccessStatusCode()` or an `IsSuccessStatusCode` check, your code can happily try to read an **error page as if it were data**.
>
> | | `IsSuccessStatusCode` | `EnsureSuccessStatusCode()` |
> |---|---|---|
> | On 4xx / 5xx | Returns `false` | **Throws** `HttpRequestException` |
> | Style | Explicit `if` / `else` handling | Exception-based |
> | Good when | You react differently to different failures (404 vs 500) | A failure should simply abort/retry the operation |

```csharp
using var response = await httpClient.GetAsync(url);

if (response.IsSuccessStatusCode)
{
    var post = await response.Content.ReadFromJsonAsync<Post>();
}
else if (response.StatusCode == HttpStatusCode.NotFound)
{
    // handle "not found" explicitly
}
else
{
    // log response.StatusCode and decide what to do
}
```

### 5.4 Add-on: shortcut methods on `HttpClient`

| Shortcut | Does |
|---|---|
| `GetStringAsync(url)` | GET, returns the body as `string` (throws on error status) |
| `GetByteArrayAsync(url)` | GET, returns `byte[]` |
| `GetStreamAsync(url)` | GET, returns a `Stream` |
| `GetFromJsonAsync<T>(url)` | GET + deserialize JSON to `T` |
| `PostAsJsonAsync(url, obj)` | POST an object as JSON |
| `PutAsJsonAsync(url, obj)` | PUT an object as JSON |
| `DeleteAsync(url)` | DELETE |

> [!warning] Detail
> The `Get...String/ByteArray/Stream/FromJson` shortcuts **throw `HttpRequestException` on non-success status codes**. `GetAsync`, `PostAsync`, etc. return the response so **you** decide.

---

## 6. Usage: `HttpClient` Lifetime (the important part)

### 6.1 Don't create one `HttpClient` per request

Creating a new `HttpClient` instance for each request can **exhaust system resources**. Instead, **reuse a single instance**.

```csharp
// BAD: new client (and new connections) every call
public async Task<string> GetAsync(string url)
{
    using var client = new HttpClient();
    return await client.GetStringAsync(url);
}

// BETTER: one shared instance
private static readonly HttpClient _client = new HttpClient();

public Task<string> GetAsync(string url) => _client.GetStringAsync(url);
```

> [!info] Add-on: why per-request creation hurts
> Each `HttpClient` owns a **connection pool** (its underlying handler) holding open **sockets**. Disposing the client closes its connections, but the operating system keeps those sockets in a **waiting state (TIME_WAIT)** for a while. Do that thousands of times and you run out of sockets (`SocketException`), even with idle CPU. Reusing the client reuses connections, which is also **faster** (no new TCP/TLS handshake each time). This is the real-world version of the resource theme in [[CSharp - Unmanaged Resources and Why Dispose Exists]].

### 6.2 Better: `IHttpClientFactory` (ASP.NET Core)

There are actually **better ways to manage `HttpClient` instances** when using `HttpClient` in the context of an ASP.NET Core application: namely via the **`IHttpClientFactory`** abstraction.

```csharp
// Program.cs: register a typed client
builder.Services.AddHttpClient<PostService>(client =>
{
    client.BaseAddress = new Uri("https://jsonplaceholder.typicode.com/");
    client.DefaultRequestHeaders.Add("Accept", "application/json");
});

// The class receives a ready-to-use, correctly managed HttpClient
public class PostService
{
    private readonly HttpClient _client;

    public PostService(HttpClient client) => _client = client;

    public Task<Post?> GetPostAsync(int id) =>
        _client.GetFromJsonAsync<Post>($"posts/{id}");
}
```

| What the factory gives you | Why it matters |
|---|---|
| **Pools and recycles** the underlying handlers | No socket exhaustion |
| **Refreshes handlers periodically** | Picks up **DNS changes** (a plain static client can keep stale connections forever) |
| **Named / typed clients** | Central config (base address, headers) per service |
| **Works with DI** | Inject `HttpClient` into your classes (see [[C# - Dependency Injection]]) |
| **Plug in resilience** | Retries, timeouts, circuit breakers (Polly / `Microsoft.Extensions.Http.Resilience`) |

### 6.3 Static shared `HttpClient`

In older applications or scenarios where resource management is a concern, using a **single static instance** of `HttpClient` is considered best practice.

> [!warning] Add-on: the one catch with a static client
> A single long-lived client can hold connections open indefinitely, so if the server's **DNS changes** (e.g. failover, blue/green deployment), your app keeps talking to the **old address**. For long-running apps, configure the handler to recycle connections:
> ```csharp
> private static readonly HttpClient _client = new HttpClient(new SocketsHttpHandler
> {
>     PooledConnectionLifetime = TimeSpan.FromMinutes(2)
> });
> ```
> In ASP.NET Core, `IHttpClientFactory` handles this for you.

### 6.4 Avoid disposing `HttpClient`

Typically, you should **avoid disposing** of `HttpClient` instances manually, even though it implements `IDisposable`. The disposal is managed automatically by the runtime in most cases.

> [!warning] Correction / precision
> The runtime does **not** automatically dispose a client you create. What the guidance really means:
> - **Don't create-and-dispose one per request** (that's the problem above).
> - A **long-lived shared client** (static or singleton) is created once and simply lives for the whole application, so you never dispose it.
> - With **`IHttpClientFactory`**, the **factory** owns and recycles the handlers, so you don't dispose the clients it gives you.
>
> This fits the ownership rule in [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]: **whoever creates it disposes it**. If a DI container or factory created it, **it** is responsible.

> [!tip] Add-on: but DO dispose the *response*
> `HttpResponseMessage` is `IDisposable` (it holds the connection until its content is read or disposed). Prefer `using var response = await httpClient.GetAsync(url);`, especially when streaming the body.

---

## 7. Add-on: Timeouts, Cancellation and Errors

```csharp
try
{
    using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10));
    using var response = await httpClient.GetAsync(url, cts.Token);
    response.EnsureSuccessStatusCode();
    var json = await response.Content.ReadAsStringAsync(cts.Token);
}
catch (HttpRequestException ex)
{
    // network failure, DNS error, or (with EnsureSuccessStatusCode) a bad status code
}
catch (OperationCanceledException)
{
    // timed out or cancelled (TaskCanceledException is a subclass)
}
```

| Situation | What you see |
|---|---|
| Server returns 404 / 500 | **No exception**; check `IsSuccessStatusCode` / `StatusCode` |
| Network down, DNS failure, connection refused | `HttpRequestException` |
| Request takes longer than `HttpClient.Timeout` (default **100 seconds**) | `TaskCanceledException` (an `OperationCanceledException`) |
| You cancel via `CancellationToken` | `OperationCanceledException` |

> [!note] Add-on: configure once
> Properties such as `BaseAddress` and `Timeout` can only be set **before the first request**. Configure them at startup, then reuse the client. `HttpClient` is **thread-safe for sending requests**, so many threads/tasks can use one instance at the same time.

> [!info] Add-on: streaming big responses
> By default `GetAsync` **buffers the whole body** before returning. For large downloads use `HttpCompletionOption.ResponseHeadersRead` and `ReadAsStreamAsync` so you can process data as it arrives (see [[CSharp - Streams (System.IO)]], section 9).

---

## 8. Pitfalls

> [!warning] Watch out
> - **`new HttpClient()` per request** (especially inside `using`): socket exhaustion and slower calls.
> - **Assuming a 404/500 throws.** It doesn't. Check the status.
> - **Blocking with `.Result` / `.Wait()`** on HTTP calls: deadlocks and wasted threads. Always `await` (see [[CSharp - Asynchronous Programming]]).
> - **Changing `DefaultRequestHeaders` / `BaseAddress` / `Timeout` after requests started** or from several threads.
> - **Baking an expiring token into a shared client's default headers.**
> - **Hard-coding secrets** (API keys, tokens) in source code.
> - **Reading huge responses into a string:** use streams.
> - **Not disposing `HttpResponseMessage`** (holds the connection).
> - **Static client + DNS changes:** use `PooledConnectionLifetime` or `IHttpClientFactory`.
> - **No timeout / cancellation** strategy for calls that may hang.
> - **Building JSON by hand** with string concatenation: use `PostAsJsonAsync` / `System.Text.Json`.

---

## 9. Interview Section

### 9.1 Main question: "How do you make HTTP requests in .NET? What should you watch out for with `HttpClient`?"

> [!quote] Say this (45-60 sec answer)
> "I use **`HttpClient`** from `System.Net.Http`. I can build an `HttpRequestMessage` with the method, headers and body and call `SendAsync`, or use shortcuts like `GetAsync`, `PostAsync` or the JSON helpers `GetFromJsonAsync` and `PostAsJsonAsync`. Everything is **async**, so I `await` it and never block with `.Result`. I read the body with `ReadAsStringAsync`, `ReadFromJsonAsync<T>`, or `ReadAsStreamAsync` for large content.
>
> Two key behaviors: `HttpClient` **doesn't throw on 4xx/5xx**, so I check `IsSuccessStatusCode` (or call `EnsureSuccessStatusCode` when an exception is what I want, like in a retry flow); and network failures or timeouts surface as `HttpRequestException` or `TaskCanceledException`.
>
> The big rule is **lifetime**: don't create a new `HttpClient` per request, because that exhausts sockets. Reuse a single instance, or better, in ASP.NET Core use **`IHttpClientFactory`**, which pools and recycles handlers and picks up DNS changes. I generally don't dispose a shared or factory-created client, but I do dispose the `HttpResponseMessage`."

### 9.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- Why shouldn't you create a new `HttpClient` for every request?
> Each client owns a connection pool. Creating and disposing many leaves sockets lingering in a waiting state, eventually exhausting available sockets, and it also loses connection reuse, which is slower.

> [!question]- What is `IHttpClientFactory` and why use it?
> An ASP.NET Core abstraction that creates `HttpClient` instances with managed, pooled and periodically recycled handlers. It avoids socket exhaustion, handles DNS changes, supports named and typed clients, integrates with DI and makes adding retries/resilience easy.

> [!question]- Does `HttpClient` throw an exception for a 404 or 500 response?
> No. It returns a response with that status code. You check `IsSuccessStatusCode` / `StatusCode`, or call `EnsureSuccessStatusCode()` to turn failures into an `HttpRequestException`.

> [!question]- `IsSuccessStatusCode` vs `EnsureSuccessStatusCode()`?
> `IsSuccessStatusCode` is a bool for 200-299 so you can handle failures explicitly. `EnsureSuccessStatusCode()` throws if the status isn't success, which suits flows where a failure should abort or be retried.

> [!question]- `ReadAsStringAsync` vs `ReadFromJsonAsync<T>` vs `ReadAsStreamAsync`?
> String gives the raw text. `ReadFromJsonAsync<T>` deserializes JSON into a typed object. `ReadAsStreamAsync` gives a `Stream`, best for large bodies. For raw bytes use `ReadAsByteArrayAsync`.

> [!question]- Default headers vs per-request headers?
> `DefaultRequestHeaders` apply to every request from the client and should be set once at startup. `HttpRequestMessage.Headers` apply to a single request, which suits changing values like per-call tokens.

> [!question]- Is `HttpClient` thread-safe?
> Sending requests is thread-safe, so one instance can serve many concurrent calls. Configuration like `BaseAddress`, `Timeout` and `DefaultRequestHeaders` should be set once before use.

> [!question]- Should you dispose `HttpClient`?
> Not per request. A shared/singleton client lives for the app's lifetime, and a client from `IHttpClientFactory` is managed by the factory. Whoever creates it owns it. Do dispose the `HttpResponseMessage`.

> [!question]- What is the problem with a static `HttpClient`?
> It can keep connections open indefinitely, so DNS changes aren't picked up. Use `SocketsHttpHandler.PooledConnectionLifetime` or `IHttpClientFactory`.

> [!question]- How do you handle timeouts and cancellation?
> `HttpClient.Timeout` (default 100 seconds) or a `CancellationToken` passed to the call. A timeout/cancel surfaces as `TaskCanceledException` (an `OperationCanceledException`), and network failures as `HttpRequestException`.

> [!question]- How do you download a large file without loading it all into memory?
> Use `HttpCompletionOption.ResponseHeadersRead`, then `ReadAsStreamAsync` and copy the stream to a `FileStream` with `CopyToAsync`.

> [!question]- Why avoid `.Result` on `HttpClient` calls?
> It blocks the thread and can deadlock in contexts with a synchronization context. Use `await`: async all the way.

### 9.3 Self-test (cover the answers)

- [ ] Describe the courier analogy and what goes wrong with a client per request.
- [ ] Write a GET that reads a string, and a POST that sends JSON.
- [ ] Difference between `DefaultRequestHeaders` and `request.Headers`.
- [ ] What happens on a 404 by default? Show two ways to handle it.
- [ ] Four ways to read a response body and when to choose each.
- [ ] Three benefits of `IHttpClientFactory`.
- [ ] Why can a static `HttpClient` go stale, and how do you fix it?
- [ ] What should you dispose and what should you not dispose?
- [ ] Which exceptions can an HTTP call throw, and when?

---

## 10. Quick Summary

```
HTTPCLIENT     high-level class for HTTP requests/responses | async all the way | System.Net.Http
REQUEST        HttpRequestMessage (method, URL, headers, body) + SendAsync | or shortcuts GetAsync/PostAsync
HEADERS        DefaultRequestHeaders = every request (set once) | request.Headers = one request
AUTH           AuthenticationHeaderValue("Bearer", token) | tokens expire -> per request | no hard-coded secrets

BODY           StringContent (manual) | PostAsJsonAsync (auto JSON)
RESPONSE       Content.ReadAsStringAsync / ReadFromJsonAsync<T> / ReadAsStreamAsync (stream) / ReadAsByteArrayAsync
STATUS         404/500 DO NOT throw | IsSuccessStatusCode (on the RESPONSE) | EnsureSuccessStatusCode throws HttpRequestException

LIFETIME       never new HttpClient per request | reuse (static) or IHttpClientFactory | factory handles DNS + pooling
DISPOSE        don't dispose shared/factory clients | DO dispose HttpResponseMessage
ERRORS         HttpRequestException (network/status) | TaskCanceledException (timeout/cancel) | default timeout 100s
```

---

## 11. Related Notes
- [[CSharp - Asynchronous Programming]]
- [[CSharp - Streams (System.IO)]]
- [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]
- [[CSharp - Unmanaged Resources and Why Dispose Exists]]
- [[C# - System.Text.Json]]
- [[C# - Dependency Injection]]
