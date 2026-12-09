---
title: C# - Interfaces (What, Why, and Dependency Injection)
tags: [csharp, interface, dependency-injection, aspnet-core, solid, testing, abstraction, interview]
aliases: [Interface, interfaces in C#, IService, interface vs abstract class, why use interfaces, IEmailService, dependency inversion]
created: 2026-12-01
status: reviewed
---

# C# - Interfaces (What, Why, and Dependency Injection)

> [!abstract] One-line summary
> An **interface** is a **contract**: it says **what** a type can do (its members) without saying **how**. Code that depends on the interface (`IEmailService`) doesn't care which class (`SmtpEmailService`, `FakeEmailService`) does the work, so you can **swap implementations, test easily, and keep code loosely coupled**. In ASP.NET Core this works hand in hand with **dependency injection**.

> [!info] Language vs runtime vs library
> `interface` is a **language** feature. Many important interfaces (`IEnumerable<T>`, `IDisposable`, `ILogger<T>`) are **library** types. The **runtime** calls the right implementation through the interface at run time.

Related: [[CSharp - Ways to Define a Class]] | [[CSharp - Static vs Instance]] | [[CSharp - Collections Overview]] | [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]] | [[CSharp - Delegates and Lambda Expressions]]

---

## 0. Mental Model

> [!tip] Analogy: the wall socket
> A wall **socket** defines a shape: "anything with this plug gets power". You don't care whether the lamp, laptop or kettle is plugged in, or who made it. The socket is the **interface**; each device is an **implementation**.
> Your code is the house wiring: it only knows about the **socket**, so you can plug in any compatible device later.

| Thing | Interface analogy |
|---|---|
| **Interface** | The socket shape / a **job description** ("must be able to `SendAsync`") |
| **Class implementing it** | A device that fits / a **person who can do that job** |
| **Code that uses the interface** | The house wiring: works with any device that fits |
| **DI container** | The electrician who decides which device gets plugged in |

---

## 1. What Is an Interface?

An interface **declares members** (methods, properties, events, indexers) that a class or struct **must provide**. It contains the **signature**, not the logic.

```csharp
public interface IEmailService
{
    Task SendAsync(string to, string subject, string body);
}

public class SmtpEmailService : IEmailService
{
    public async Task SendAsync(string to, string subject, string body)
    {
        // real logic: connect to an SMTP server and send
        await Task.CompletedTask;
    }
}
```

```csharp
IEmailService email = new SmtpEmailService();   // variable of the INTERFACE type, object of the CLASS
await email.SendAsync("a@b.com", "Hi", "Hello");
```

### 1.1 Rules and facts

| Fact | Detail |
|---|---|
| **Naming** | Start with `I` (`IEmailService`, `IDisposable`) |
| **Members** | Methods, properties, events, indexers. Implicitly `public` |
| **No instance fields, no instance constructors** | An interface holds no per-object data |
| **Can't be instantiated** | `new IEmailService()` is an error. You create a class that implements it |
| **A class can implement many interfaces** | `class Foo : IA, IB, IC` (this is how C# gets "multiple inheritance" of contracts) |
| **A class can inherit only one base class** | But many interfaces |
| **Structs can implement interfaces too** | (Casting a struct to an interface **boxes** it) |
| **Interfaces can inherit other interfaces** | `interface IList<T> : ICollection<T>` |
| **A class must implement every member** | Otherwise it's a compile error (unless the class is `abstract`) |
| **Static classes can't implement interfaces** | See [[CSharp - Static vs Instance]] |

### 1.2 Add-on: newer interface features (know they exist)

| Feature | Version | Meaning |
|---|---|---|
| **Default interface methods** | C# 8 | An interface member can have a body (a default implementation) |
| **Static members** | C# 8 | Interfaces can contain static members |
| **`static abstract` members** | C# 11 | Interfaces can require static members (basis of "generic math", e.g. `INumber<T>`) |

> [!note] Use sparingly
> Default interface methods exist mainly so that library authors can **add a member to a published interface without breaking everyone**. They don't turn interfaces into abstract classes. In day-to-day code, interfaces are still **pure contracts**.

---

## 2. Interface vs Abstract Class

| | **Interface** | **Abstract class** |
|---|---|---|
| Purpose | A **contract** ("can do") | A **partial base** with shared code ("is a") |
| Instance fields / state | **No** | **Yes** |
| Constructors | No (instance) | Yes |
| Implementation | Normally none (default methods are rare) | Can mix implemented and abstract members |
| Multiple per class | **Yes** (many interfaces) | **No** (one base class) |
| Access modifiers on members | Public by default | Any |
| Best when | Unrelated types share a **capability**; you want **swappable** parts | Related types share **code and state** |

> [!tip] Rule of thumb
> - **Interface** = "**can do**" (`IDisposable`: "can be disposed", `IEnumerable<T>`: "can be iterated").
> - **Abstract class** = "**is a kind of**" with shared behavior (`Shape` with common code).
> - Need both? A class can inherit an abstract class **and** implement interfaces.

More on abstract classes: [[CSharp - Ways to Define a Class]].

---

## 3. Why Use Interfaces? (the core reasons)

### 3.1 The problem: tightly coupled code

```csharp
public class OrderService
{
    private readonly SmtpEmailSender _email = new SmtpEmailSender();   // hard-wired to ONE concrete class

    public void PlaceOrder(Order order)
    {
        // ... save order
        _email.Send(order.CustomerEmail, "Order placed");
    }
}
```

| Problem | Why it hurts |
|---|---|
| **Can't unit test** | Running `PlaceOrder` sends a **real email** (and needs SMTP settings) |
| **Can't swap providers** | Switching to SendGrid means editing `OrderService` |
| **`OrderService` knows how to build the sender** | It must know its configuration and construction details |
| **Changes ripple** | Changing the email class can break everything that creates it |

### 3.2 The fix: depend on an interface

```csharp
public interface IEmailSender
{
    Task SendAsync(string to, string message);
}

public class SmtpEmailSender : IEmailSender { /* real SMTP code */ public Task SendAsync(string to, string message) => Task.CompletedTask; }
public class SendGridEmailSender : IEmailSender { /* SendGrid code */ public Task SendAsync(string to, string message) => Task.CompletedTask; }
public class FakeEmailSender : IEmailSender { /* records calls, sends nothing */ public Task SendAsync(string to, string message) => Task.CompletedTask; }

public class OrderService
{
    private readonly IEmailSender _email;                       // knows ONLY the contract

    public OrderService(IEmailSender email) => _email = email;  // given from outside ("injected")

    public async Task PlaceOrderAsync(Order order)
    {
        // ... save order
        await _email.SendAsync(order.CustomerEmail, "Order placed");
    }
}
```

```mermaid
flowchart LR
    O["OrderService"] -->|depends on| I["IEmailSender<br/>(contract)"]
    S["SmtpEmailSender"] -.implements.-> I
    G["SendGridEmailSender"] -.implements.-> I
    F["FakeEmailSender<br/>(tests)"] -.implements.-> I
```

`OrderService` never changes when you swap the implementation.

### 3.3 The benefits, summarized

| Benefit | What it means |
|---|---|
| **Abstraction** | Callers depend on **what** (the contract), not **how** (the code) |
| **Loose coupling** | Parts of the system change independently |
| **Swappable implementations** | SQL vs in-memory, SMTP vs SendGrid, real vs fake |
| **Testability** | Replace real dependencies (database, email, clock, HTTP) with **fakes/mocks** in unit tests |
| **Polymorphism** | Treat different classes uniformly through one type (`IEnumerable<T>` works on arrays, lists, queries...) |
| **Multiple contracts** | One class can play several roles (`IDisposable` + `IComparable<T>`) |
| **Team/design clarity** | Agree on the contract first; implement and consume in parallel |
| **Cross-cutting wrappers** | Add logging/caching by **wrapping** an implementation with another one (decorator pattern) |
| **Plugin architectures** | Load unknown implementations at runtime that satisfy a known interface |

### 3.4 The principle behind it: Dependency Inversion

> [!info] SOLID: the "D" (Dependency Inversion Principle)
> **High-level code should not depend on low-level details; both should depend on abstractions.**
> `OrderService` (high-level business logic) shouldn't depend on `SmtpEmailSender` (low-level detail). Both depend on `IEmailSender` (abstraction).
>
> Related: the **"I" (Interface Segregation Principle)**: prefer **small, focused interfaces** over one huge one, so classes aren't forced to implement members they don't need.

---

## 4. Interfaces You Already Use in .NET

The framework itself is built on interfaces:

| Interface | Meaning | Where you see it |
|---|---|---|
| `IEnumerable<T>` | "Can be iterated" | `foreach`, LINQ, all collections ([[CSharp - Collections Overview]], [[CSharp - LINQ]]) |
| `IDisposable` / `IAsyncDisposable` | "Releases resources" | `using` / `await using` ([[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]) |
| `IComparable<T>` | "Can be ordered" | `Sort()`, `OrderBy` |
| `IEquatable<T>` | "Can be compared for equality" | `Distinct`, dictionary keys, records |
| `IList<T>`, `ICollection<T>`, `IDictionary<TKey, TValue>` | Collection abilities | Collection design |
| `IQueryable<T>` | "Query that can be translated" | EF Core ([[CSharp - LINQ]]) |
| `ILogger<T>` | Logging | Injected everywhere in ASP.NET Core |
| `IConfiguration`, `IOptions<T>` | Settings | App configuration |
| `IHttpClientFactory` | Creates `HttpClient`s | [[CSharp - HTTP Requests (HttpClient)]] |

> [!tip] Notice the pattern
> `foreach` works on **anything** that implements `IEnumerable<T>`, and `using` works on **anything** that implements `IDisposable`. You code against the **capability**, not the specific type. That's the whole idea of interfaces, and the language uses it itself.

---

## 5. Interfaces and Dependency Injection in ASP.NET Core

### 5.1 What is dependency injection (DI)?

Instead of a class **creating** its dependencies with `new`, it **asks for them** (usually in its constructor), and a **DI container** supplies them. ASP.NET Core has a **built-in DI container**.

```mermaid
flowchart TD
    A["Program.cs<br/>register: IEmailService -> SmtpEmailService"] --> B["DI container"]
    C["Request arrives"] --> D["Container creates OrdersController"]
    D --> E["Needs IEmailService in constructor"]
    B --> E
    E --> F["Container supplies a SmtpEmailService instance"]
    F --> G["Controller uses it through the interface"]
```

### 5.2 The standard pattern: interface + service class

```csharp
// 1. The contract
public interface IEmailService
{
    Task SendAsync(string to, string subject, string body);
}

// 2. The implementation
public class SmtpEmailService : IEmailService
{
    private readonly ILogger<SmtpEmailService> _logger;

    public SmtpEmailService(ILogger<SmtpEmailService> logger) => _logger = logger;

    public Task SendAsync(string to, string subject, string body)
    {
        _logger.LogInformation("Sending email to {To}", to);
        return Task.CompletedTask;       // real SMTP code goes here
    }
}

// 3. Register it (Program.cs)
builder.Services.AddScoped<IEmailService, SmtpEmailService>();

// 4. Use it: ask for the INTERFACE in the constructor
public class OrdersController : ControllerBase
{
    private readonly IEmailService _email;

    public OrdersController(IEmailService email) => _email = email;

    [HttpPost]
    public async Task<IActionResult> Create(Order order)
    {
        // ... save order
        await _email.SendAsync(order.CustomerEmail, "Order placed", "Thanks!");
        return Ok();
    }
}
```

> [!info] Remember: this answers "why `IService` and `Service`?"
> - **`IEmailService`** = what the **callers need** (the contract).
> - **`SmtpEmailService`** = **how** it's done (the implementation).
> - The controller depends on the interface, the **container decides** which class to supply. Change the registration line, and the whole app uses a new implementation with **no other code changes**.
> - In tests you register or pass a **fake** instead.

### 5.3 Service lifetimes (how long the container keeps an instance)

| Registration | New instance... | Typical use |
|---|---|---|
| `AddTransient<I, T>()` | **Every time** it's requested | Lightweight, stateless services |
| `AddScoped<I, T>()` | **Once per HTTP request** | Most app services, `DbContext` |
| `AddSingleton<I, T>()` | **Once for the app's lifetime** | Caches, config, shared clients |

> [!warning] Captive dependency
> A **singleton** must not depend on a **scoped** service (the scoped instance would be "captured" and live far too long). Longer-lived services should only depend on equal or longer-lived ones.

> [!note] Add-on: why a static class doesn't work here
> A **static class can't implement an interface and can't be injected**, which is why services that need configuration, dependencies or testing are **instance classes behind an interface**. See [[CSharp - Static vs Instance]], section 4.

---

## 6. Is an Interface Necessary in .NET and ASP.NET?

> [!quote] Honest answer
> **No, not technically.** Neither the C# language nor ASP.NET Core **requires** an interface for every service. The DI container can register a concrete class directly:
> ```csharp
> builder.Services.AddScoped<EmailService>();      // no interface, works fine
> ```
> The "`IFoo` + `Foo` for every class" habit is a **convention**, not a rule. It is **very common**, and it's valuable **when it earns its place**, but it is sometimes done out of habit.

### 6.1 When an interface is worth it

| Use an interface when... | Example |
|---|---|
| There are (or will likely be) **several implementations** | `IPaymentGateway` (Stripe, PayPal) |
| The class touches **something external or hard to test** | Database, file system, network, **email**, **clock**, random numbers |
| You want to **unit test** consumers with fakes/mocks | `IOrderRepository` replaced by an in-memory fake |
| It's a **boundary** between layers or a **public API** of a library | `IUserRepository` between business and data layers |
| You want to **wrap** behavior (logging, caching, retries) around a service | Decorator over `IProductService` |
| A **plugin** system loads unknown implementations | `IPlugin` |
| It describes a **capability** many unrelated types share | `IDisposable`, `IEnumerable<T>` |

### 6.2 When you can skip it

| Skip the interface when... | Why |
|---|---|
| **Simple data types** (DTOs, models, entities, records, request/response classes) | No behavior to swap or mock |
| **Pure utility/static helpers** (math, string helpers) | Nothing to substitute ([[CSharp - Static vs Instance]]) |
| **Internal glue classes** with one purpose that nothing else needs to replace | Extra files, no benefit |
| An interface that will **only ever have one implementation** and **nothing needs faking** | Adds indirection and noise ("YAGNI": you aren't gonna need it) |

> [!warning] A balanced view (both camps exist)
> - **For:** interfaces make code **testable and flexible**, and most .NET codebases and tutorials use them for services.
> - **Against:** blindly creating an interface for **every** class adds clutter, extra navigation (click "go to implementation" everywhere), and gives no real flexibility if there will only ever be one implementation. Modern tooling can also mock some concrete classes, and DI works with concrete types.
> - **Practical rule:** add an interface at **real seams** (external dependencies, multiple implementations, test boundaries). You can always **extract an interface later** (IDEs do it in a click) when a second implementation or a test need appears.

---

## 7. How to Use Interfaces: Step by Step

1. **Identify the seam:** what would you want to swap or fake? (email, repository, clock, HTTP calls)
2. **Define a small interface** with only the members callers need.
3. **Implement** it in a class.
4. **Depend on the interface** in consumers (constructor parameter, `private readonly` field).
5. **Register** the mapping in DI (`AddScoped<IFoo, Foo>()`).
6. **Test** consumers with a fake or mock implementation.

### 7.1 Testing with a fake (no mocking library needed)

```csharp
public class FakeEmailSender : IEmailSender
{
    public List<string> SentTo { get; } = new();

    public Task SendAsync(string to, string message)
    {
        SentTo.Add(to);              // record instead of really sending
        return Task.CompletedTask;
    }
}

[Fact]
public async Task PlaceOrder_SendsConfirmationEmail()
{
    var fake = new FakeEmailSender();
    var service = new OrderService(fake);          // inject the fake

    await service.PlaceOrderAsync(new Order { CustomerEmail = "ada@example.com" });

    Assert.Contains("ada@example.com", fake.SentTo);   // verified, and no real email was sent
}
```

> [!tip] Mocking libraries
> Libraries like **Moq** or **NSubstitute** generate fakes of an interface for you (`Substitute.For<IEmailSender>()`), which is convenient when interfaces are large or you want to verify calls.

### 7.2 Other useful interface techniques

**Implement multiple interfaces**

```csharp
public class ReportFile : IDisposable, IComparable<ReportFile>
{
    public void Dispose() { /* release resources */ }
    public int CompareTo(ReportFile? other) => 0;
}
```

**Explicit implementation** (members only visible through the interface; useful for name clashes)

```csharp
public class Logger : ILogWriter
{
    void ILogWriter.Write(string text) { /* only callable via an ILogWriter reference */ }
}
```

**Generic interfaces**

```csharp
public interface IRepository<T>
{
    Task<T?> GetByIdAsync(int id);
    Task AddAsync(T item);
}

public class CustomerRepository : IRepository<Customer> { /* ... */ }
```

**Decorator (wrap with extra behavior)**

```csharp
public class LoggingEmailSender : IEmailSender
{
    private readonly IEmailSender _inner;
    private readonly ILogger<LoggingEmailSender> _logger;

    public LoggingEmailSender(IEmailSender inner, ILogger<LoggingEmailSender> logger)
    {
        _inner = inner;
        _logger = logger;
    }

    public async Task SendAsync(string to, string message)
    {
        _logger.LogInformation("Sending to {To}", to);
        await _inner.SendAsync(to, message);       // delegate to the real one
    }
}
```

> [!tip] Design tip: keep interfaces small and focused
> Prefer `IEmailSender` with one method over `IEverythingService` with 30. Small interfaces are easier to implement, fake and understand (Interface Segregation Principle).

---

## 8. Common Mistakes and Smells

> [!warning] Watch out
> - **An interface for every class** by habit (including DTOs and static-like helpers).
> - **Fat interfaces** with many unrelated members.
> - **Leaking implementation details** through the interface (returning concrete types, exposing `SqlConnection`).
> - **`new` inside consumers** (`new SmtpEmailSender()`), which defeats the point.
> - **Injecting `IServiceProvider` and resolving manually** (the "service locator" anti-pattern). Ask for what you need in the constructor.
> - **Lifetime mismatches** (singleton holding a scoped service).
> - **Interface + exactly one implementation + no tests + no seam**: probably unnecessary.
> - **Naming the interface after the class** (`IUserServiceImpl`). Name by the capability: `IUserService`, `IEmailSender`.
> - **Changing a published interface** (adding members) breaks every implementer (default interface methods or a new interface can help).
> - **Static classes for services** that need DI or testing.

---

## 9. Interview Section

### 9.1 Main question: "What is an interface and why do .NET developers use interfaces (and an `IService` + `Service` pair) all the time?"

> [!quote] Say this (45-60 sec answer)
> "An **interface** is a **contract** that defines *what* a type can do, its method and property signatures, without the implementation. A class **implements** it, and a class can implement many interfaces.
>
> We use them mainly for **abstraction and loose coupling**: consumer code depends on the interface, not a concrete class, so I can **swap implementations**, like SMTP vs SendGrid, or SQL vs in-memory, without changing the consumer. That also makes code **testable**, because in unit tests I can inject a fake or mock instead of a real database or email service. This is the **Dependency Inversion Principle**.
>
> In ASP.NET Core it's paired with **dependency injection**: I define `IEmailService`, implement `SmtpEmailService`, register it with `AddScoped<IEmailService, SmtpEmailService>()`, and ask for `IEmailService` in a constructor. The container supplies the instance.
>
> It's **not technically required**: you can register concrete classes, and not every class needs an interface. I add interfaces at real seams, like external dependencies, multiple implementations, or test boundaries, and skip them for simple models and helpers."

### 9.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is an interface?
> A contract listing members (methods, properties, events, indexers) that implementing classes or structs must provide. It defines what a type can do, not how.

> [!question]- Interface vs abstract class?
> An interface is a pure contract (no instance state), a class can implement many. An abstract class can hold state, constructors and shared implemented code, but a class can inherit only one. Use an interface for a capability, an abstract class for shared base behavior.

> [!question]- Why do we create `IService` and `Service`?
> The interface is the contract callers depend on, and the class is one implementation. It allows swapping implementations, unit testing with fakes, and registering the mapping in DI. It's a convention that pays off at real seams.

> [!question]- Is it necessary to create an interface for every service?
> No. It's a convention, not a requirement. DI can register concrete classes. Use interfaces where you need multiple implementations, testability, or a clear boundary; skip them for simple, single-purpose classes and data types.

> [!question]- What is dependency injection?
> A technique where a class receives its dependencies from the outside (usually via its constructor) instead of creating them with `new`. In ASP.NET Core a built-in container creates and supplies them.

> [!question]- What is the Dependency Inversion Principle?
> High-level modules shouldn't depend on low-level modules; both should depend on abstractions. Business logic depends on `IEmailSender`, not on `SmtpEmailSender`.

> [!question]- Can an interface have an implementation?
> Since C# 8, yes: default interface methods. They exist mainly so published interfaces can evolve without breaking implementers. Normally interfaces are still pure contracts.

> [!question]- Can an interface have fields or a constructor?
> No instance fields and no instance constructors (it holds no per-object state). It can have properties, methods, events, indexers, and (since C# 8) static members.

> [!question]- Can a class implement multiple interfaces? Can it inherit multiple classes?
> It can implement as many interfaces as it wants, but inherit from only one class.

> [!question]- What is explicit interface implementation?
> Implementing a member as `void IFoo.Method()`, so it's only accessible through an `IFoo` reference. Useful for name conflicts between interfaces or hiding members from the class's public surface.

> [!question]- Can you create an instance of an interface?
> No. You create an instance of a class that implements it and hold it in a variable of the interface type.

> [!question]- Can a struct implement an interface? Any catch?
> Yes. Converting a struct to an interface type boxes it (allocates on the heap), which can matter for performance.

> [!question]- What is Interface Segregation?
> Prefer several small, focused interfaces over one large one, so implementers aren't forced to implement members they don't need.

> [!question]- How do interfaces make unit testing easier?
> Consumers depend on the interface, so tests can inject a fake or a mock (hand-written or from Moq/NSubstitute) instead of the real database, email service or HTTP client.

> [!question]- Why can't a static class be injected?
> A static class can't implement an interface and has no instances, so the DI container can't create or substitute it. Services that need DI or testing should be instance classes, usually behind an interface.

> [!question]- What do `AddTransient`, `AddScoped` and `AddSingleton` mean?
> Transient: new instance every request for it. Scoped: one per HTTP request. Singleton: one for the whole application lifetime. Don't make a singleton depend on a scoped service.

> [!question]- Interface vs delegate for callbacks?
> A delegate suits a single method and works well with lambdas. An interface suits a contract with several related members or when implementers have their own state and identity. (An interface with one method is conceptually similar to a delegate.)

> [!question]- Why do we pass `IEnumerable<T>` instead of `List<T>` to methods?
> It's the more general contract: arrays, lists, sets and LINQ queries all satisfy it, and it signals that the method only reads the sequence. See [[CSharp - Collections Overview]].

### 9.3 Self-test (cover the answers)

- [ ] Define an interface and give three rules about what it can and can't contain.
- [ ] Interface vs abstract class: two differences and when to pick each.
- [ ] Rewrite a class that does `new SmtpEmailSender()` internally so it depends on `IEmailSender`.
- [ ] Explain DI and show the register-then-inject flow in four lines.
- [ ] Why does `IEmailService` make unit tests easier? Write a tiny fake.
- [ ] Is an interface per class required? Give two cases to use one and two to skip it.
- [ ] Name five interfaces from the .NET library and what they enable.
- [ ] What is the difference between transient, scoped and singleton? What is a captive dependency?
- [ ] What is explicit interface implementation and when is it useful?
- [ ] What does the Dependency Inversion Principle say?

---

## 10. Quick Summary

```
INTERFACE      contract: WHAT, not HOW | members only (no instance fields/ctors) | implemented by classes/structs
RULES          I-prefix | many interfaces per class | one base class only | can't be new'ed | static classes can't implement
VS ABSTRACT    interface = "can do" (capability, no state) | abstract class = "is a" (shared code + state)

WHY            abstraction | loose coupling | swap implementations | testability (fakes/mocks) | polymorphism
PRINCIPLE      Dependency Inversion: depend on abstractions | Interface Segregation: keep them small

IN .NET        IEnumerable<T> (foreach/LINQ) | IDisposable (using) | IComparable | ILogger<T> | IConfiguration
IN ASP.NET     interface + class + register (AddScoped<I, T>) + constructor injection
LIFETIMES      Transient = every time | Scoped = per request | Singleton = per app | no singleton -> scoped

NECESSARY?     NO, a convention | use at real seams: external deps, multiple impls, tests, boundaries
SKIP FOR       DTOs/models | static utilities | single-use internal glue | "only ever one implementation" with no seam
```

---

## 11. Related Notes
- [[CSharp - Ways to Define a Class]]
- [[CSharp - Static vs Instance]]
- [[CSharp - Collections Overview]]
- [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]
- [[CSharp - HTTP Requests (HttpClient)]]
- [[C# - Dependency Injection]]
- [[C# - Unit Testing]]
