---
title: C# - Reflection and Attributes
tags: [csharp, reflection, attributes, metadata, system-reflection, custom-attributes, interview]
aliases: [Reflection, Attributes, GetType, typeof, PropertyInfo, MethodInfo, custom attribute, annotations]
created: 2026-12-01
status: reviewed
---

# C# - Reflection and Attributes

> [!abstract] One-line summary
> **Reflection** lets your code **inspect and manipulate its own metadata at runtime** (types, properties, methods, constructors). **Attributes** are **labels (metadata)** you attach to code, like `[Required]`. An attribute **does nothing by itself**: frameworks use **reflection to read it** and then add behavior. That is how validation, serialization, routing, and test discovery work.

> [!info] Language vs runtime vs library
> This topic touches all three layers:
> - **Language:** the attribute syntax `[Something]`.
> - **Library:** the `System.Attribute` base class and the `System.Reflection` namespace (`Type`, `PropertyInfo`, `MethodInfo`...).
> - **Runtime:** the metadata stored in the compiled assembly, which reflection reads.

Related: [[CSharp - Delegates and Lambda Expressions]] | [[CSharp - LINQ]] | [[CSharp - Static vs Instance]] | [[CSharp - Modifiers]]

> [!info] How to read this note
> The core explanations and code from the lesson are kept in order. Boxes labelled **Add-on**, **Correction**, **Remember** or **Author's opinion** are extras for understanding and interviews.

---

## 0. Mental Model

> [!tip] Analogy: the building blueprint and sticky notes
> Your compiled program carries a **blueprint** of itself: every class, property and method (the **metadata**).
> - **Reflection** = a **building inspector** who can pull out the blueprint **while the building is in use**, ask "what rooms exist?", and even **open doors** (call methods, change values).
> - **Attributes** = **sticky notes** attached to parts of the blueprint ("this room must not be empty").
> A sticky note **doesn't do anything on its own**. Someone (a framework) has to **read it** (via reflection) and act on it.

```mermaid
flowchart LR
    A["You write code<br/>with attributes"] --> B["Compiler stores<br/>metadata in the assembly"]
    B --> C["At runtime a framework<br/>uses reflection to read it"]
    C --> D["Framework applies behavior<br/>validate, route, serialize, test"]
```

| | Reflection | Attributes |
|---|---|---|
| **What** | The **ability to read/use metadata** at runtime | The **metadata itself** (labels on code) |
| **Role** | The reader / inspector | The label being read |
| **Lives in** | `System.Reflection` | `System.Attribute` (+ attribute syntax in C#) |

---

## 1. Reflection

First things first, what is reflection?

**Reflection is the ability to inspect and manipulate the metadata of your code at runtime.** For example, if you wanted to print the properties of an object to the console, you could use reflection to do so:

```csharp
public void PrintProperties(object obj)
{
    var type = obj.GetType();
    var properties = type.GetProperties();

    foreach (var property in properties)
    {
        var propertyValue = property.GetValue(obj);
        Console.WriteLine($"{property.Name}: {propertyValue}");
    }
}
```

You can use it to **invoke methods, set properties, and more**, all at runtime.

> [!info] Remember: how this works
> 1. `obj.GetType()` returns a **`Type`** object that **describes** the object's class (its "blueprint").
> 2. `type.GetProperties()` returns an array of **`PropertyInfo`**, one per property.
> 3. `property.GetValue(obj)` reads that property's value **from a particular object**.
>
> The method works for **any** object, even a type it knew nothing about when it was compiled. That is the power of reflection.

> [!note] Add-on: what `GetProperties()` returns by default
> Only **public instance** properties. To include private, static or others, pass `BindingFlags`:
> ```csharp
> using System.Reflection;
> var all = type.GetProperties(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance);
> ```

### 1.1 Setting properties using reflection

```csharp
var person = new Person { Name = "Spencer" };
var type = person.GetType();
var nameProperty = type.GetProperty("Name");
nameProperty.SetValue(person, "New Name");

Console.WriteLine(person.Name);
```

> [!warning] Add-on: the property is found **by a string**
> `GetProperty("Name")` returns **`null`** if there is no public property with that name (typo, wrong casing, or private), and then `SetValue` throws a `NullReferenceException`. The compiler can't check the string. Prefer `nameof(Person.Name)` instead of a hard-coded string so renames stay in sync:
> ```csharp
> var nameProperty = typeof(Person).GetProperty(nameof(Person.Name));
> ```
> (`typeof(Person)` gets the `Type` without needing an instance.)

### 1.2 Invoking methods using reflection

```csharp
var person = new Person { Name = "Spencer" };
var type = person.GetType();
var method = type.GetMethod("ToString");
var result = method.Invoke(person, null);

Console.WriteLine(result);
```

> [!note] Add-on
> `Invoke(target, arguments)`: the first argument is the object to call it on, the second is an `object[]` of method arguments (`null` for none). The return value comes back as `object`. If a method name is **overloaded**, `GetMethod("Name")` can throw `AmbiguousMatchException`; pass the parameter types to pick one.

### 1.3 Instantiating types using reflection

You can even **instantiate types** using reflection:

```csharp
var person = new Person { Name = "Spencer" };
var type = person.GetType();
var constructor = type.GetConstructor(Type.EmptyTypes);
var result = constructor.Invoke();

Console.WriteLine(result.ToString());
```

> [!warning] Correction: this snippet won't compile as written
> `ConstructorInfo.Invoke` requires an argument (the `object[]` of constructor parameters). For a parameterless constructor pass `null` (or an empty array):
> ```csharp
> var result = constructor.Invoke(null);                  // calls Person()
> ```
> `GetConstructor(Type.EmptyTypes)` looks for a **public parameterless** constructor and returns `null` if there isn't one.
>
> The simplest way to create an object by reflection is usually **`Activator`**:
> ```csharp
> object p1 = Activator.CreateInstance(typeof(Person));    // by Type
> Person p2 = Activator.CreateInstance<Person>();          // generic
> ```

### 1.4 Add-on: the main reflection types

| Type | Represents | Get it from |
|---|---|---|
| `Type` | A class/struct/interface (the blueprint) | `typeof(Person)`, `obj.GetType()` |
| `PropertyInfo` | A property | `type.GetProperty(...)`, `type.GetProperties()` |
| `MethodInfo` | A method | `type.GetMethod(...)`, `type.GetMethods()` |
| `FieldInfo` | A field | `type.GetField(...)` |
| `ConstructorInfo` | A constructor | `type.GetConstructor(...)` |
| `Assembly` | A compiled `.dll` / `.exe` | `Assembly.GetExecutingAssembly()`, `typeof(Person).Assembly` |

> [!tip] Add-on: reflection results work with LINQ
> `GetProperties()` returns an array, so LINQ applies:
> ```csharp
> var stringProps = typeof(Person).GetProperties()
>                                 .Where(p => p.PropertyType == typeof(string))
>                                 .Select(p => p.Name);
> ```

---

## 2. Why in the Heck Is This Useful?

The first time the author found out about reflection was in an advanced .NET class roughly 1-2 years after starting to program. The first thought: **"why the heck would I ever need this?"**

If you're thinking this yourself, you're in good company. The goal for now is to show the **capability** of reflection and demonstrate its usefulness more when getting into the ASP.NET Core course.

> [!quote] 🌶️🌶️🌶️ Author's opinion
> Einstein once said "never memorize something that you can look up". What I'm trying to say is that **you don't need to memorize this**. The use cases for reflection revealed themselves throughout my career. It's way more important that you **know it exists** and know that you **can use it when you need it**.

### 2.1 Add-on: where reflection is used (you already rely on it)

| Area | How reflection helps |
|---|---|
| **JSON serialization** (`System.Text.Json`) | Finds an object's properties and reads/writes their values to build or parse JSON |
| **ORMs** (Entity Framework Core) | Maps class properties to database columns |
| **Dependency injection** | Finds constructors and creates objects with the right dependencies |
| **ASP.NET Core** | Discovers controllers and actions, binds request data to model properties, runs validation |
| **Test frameworks** (xUnit, NUnit) | Finds methods marked `[Fact]` / `[Test]` and runs them |
| **Plugins** | Loads assemblies at runtime and finds types that implement an interface |
| **Object mappers, logging, serializers** | Copy or print members of arbitrary objects |

> [!info] Remember
> Reflection is mostly something **frameworks and libraries** use. **Application code** rarely needs it directly. This is why the advice is "know it exists".

### 2.2 Add-on: the costs of reflection

> [!warning] Use it deliberately
> | Cost | Why it matters |
> |---|---|
> | **Slower** | Looking up members and invoking them dynamically is much slower than normal calls. Cache `Type`/`PropertyInfo` objects instead of looking them up repeatedly. |
> | **No compile-time safety** | Names are strings, so typos and renames fail at **runtime**, not compile time. |
> | **Breaks encapsulation** | With `BindingFlags.NonPublic` you can reach **private** members, which can violate a class's design. |
> | **Trimming / Native AOT** | Code found only by reflection can be removed or unsupported when trimming or compiling ahead of time. Modern libraries often use **source generators** instead. |
>
> Prefer normal code (interfaces, generics, lambdas) when you can; use reflection when the type truly isn't known until runtime.

---

## 3. Attributes

**Attributes** are a feature of .NET that can be used to **annotate your code with additional metadata** that frameworks can use to add additional behaviors to your code. (Reflection is the component that allows you to **read the values from these attributes**, which is why reflection came first!)

Most languages have some flavor of attributes. They're referred to as **"annotations"** in some languages and **"decorators"** in others.

> [!warning] Add-on: attributes are **only labels**
> Unlike "decorators" in some languages (which **wrap and change** a function), a C# attribute is **pure metadata**. It does **nothing** until some code reads it with reflection (or the compiler or runtime recognizes it). `[Required]` on a property doesn't validate anything by itself; the **validation framework** reads it and does the validating.

### 3.1 Example: a request class

Say you have a class that represents an incoming request to create an employee:

```csharp
public class CreateEmployeeRequest
{
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string Department { get; set; }
}
```

You may want to add additional metadata to the class to indicate that we should **validate** some of the properties:

```csharp
public class CreateEmployeeRequest
{
    [Required]
    public string FirstName { get; set; }
    [Required]
    public string LastName { get; set; }
    [Required]
    public string Department { get; set; }
}
```

The `RequiredAttribute` is there to indicate the property is required. (It's part of the `System.ComponentModel.DataAnnotations` namespace, covered more in the API course.)

> [!note] Add-on: the `Attribute` suffix
> The class is really named **`RequiredAttribute`**, but C# lets you **drop the `Attribute` suffix** when applying it: `[Required]` means `[RequiredAttribute]`.

### 3.2 Attribute arguments

Attributes can have **additional arguments** that are used to modify them. For example, the `RequiredAttribute` by itself only means that the property must be non-null. You can add arguments such as `AllowEmptyStrings` to modify the behavior:

```csharp
[Required(AllowEmptyStrings = false)]
public string FirstName { get; set; }
```

> [!warning] Correction on the wording and the behavior
> - `AllowEmptyStrings` is not "an additional attribute"; it is a **property of the attribute** that you set with a **named argument** (`Name = value`).
> - By default, `[Required]` already **rejects empty strings** (`AllowEmptyStrings` defaults to `false`). So `[Required(AllowEmptyStrings = false)]` is the same as `[Required]`. You write `AllowEmptyStrings = true` when you **want to permit** empty strings.

| Argument kind | Syntax | Defined in the attribute as |
|---|---|---|
| **Positional** | `[NamedThing("Spencer")]` | A **constructor parameter** |
| **Named** | `[NamedThing(Name = "Spencer")]` | A **public property or field** with a setter |

### 3.3 What can you use attributes on?

You can use attributes on **most any declaration** in C#: **classes, methods, properties, fields, parameters**, and more.

The author most commonly uses attributes on **classes, methods, and properties**, with many examples in the ASP.NET Core APIs course, where attributes become really important.

```csharp
[ApiController]                       // on a class
public class EmployeesController
{
    [HttpGet("{id}")]                 // on a method
    public IActionResult Get([FromRoute] int id) { ... }   // on a parameter
}
```

> [!note] Add-on
> Other common targets: enums, interfaces, return values, and whole assemblies (`[assembly: InternalsVisibleTo("MyApp.Tests")]`). You can stack several attributes: `[Required, MaxLength(50)]` or one per line.

### 3.4 Does the author ever declare their own attributes?

They have, but it's **not super common**. Mainly when writing a **library intended for internal consumption** at the organization. Most of the time you use what other people have written, but custom attributes are absolutely available to add custom behavior to your code.

---

## 4. Creating Your Own Attribute

Creating your own attribute is pretty simple. Create a class that **inherits from `Attribute`**.

```csharp
public class NamedThingAttribute : Attribute
{
    public string Name { get; set; }
}
```

You can then use the attribute like this:

```csharp
[NamedThing(Name = "Spencer")]
public class MyClass
{
}
```

You can also use **constructors** to pass **required arguments** to the attribute:

```csharp
public class NamedThingAttribute : Attribute
{
    public string Name { get; }

    public NamedThingAttribute(string name)
    {
        Name = name;
    }
}
```

> [!note] Add-on: usage with the constructor version
> With the constructor version, the value is **positional** (and required):
> ```csharp
> [NamedThing("Spencer")]
> public class MyClass { }
> ```

### 4.1 Add-on: restricting where it can be used: `[AttributeUsage]`

```csharp
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false)]
public class NamedThingAttribute : Attribute
{
    public string Name { get; }
    public NamedThingAttribute(string name) => Name = name;
}
```

- `AttributeTargets` limits where it can be applied (here: classes and methods only). Applying it elsewhere is a **compile error**.
- `AllowMultiple` controls whether it can be applied more than once to the same item.
- **Naming convention:** end the class name with `Attribute`.

### 4.2 Add-on: reading an attribute with reflection (the missing piece)

This is the step a framework performs:

```csharp
using System.Reflection;

var attribute = typeof(MyClass).GetCustomAttribute<NamedThingAttribute>();

if (attribute != null)
{
    Console.WriteLine(attribute.Name);    // "Spencer"
}
```

### 4.3 Add-on: a tiny validator (reflection + attributes together)

```csharp
public class MyRequiredAttribute : Attribute { }       // just a label

public class CreateEmployeeRequest
{
    [MyRequired] public string? FirstName { get; set; }
    [MyRequired] public string? LastName { get; set; }
    public string? Nickname { get; set; }              // optional
}

public static class Validator
{
    public static List<string> Validate(object obj)
    {
        var errors = new List<string>();

        foreach (var property in obj.GetType().GetProperties())
        {
            bool isRequired = property.GetCustomAttribute<MyRequiredAttribute>() != null;

            if (isRequired && property.GetValue(obj) is null)
                errors.Add($"{property.Name} is required");
        }

        return errors;
    }
}

var request = new CreateEmployeeRequest { FirstName = "Ada" };
var problems = Validator.Validate(request);            // ["LastName is required"]
```

> [!info] Remember: this is exactly how `[Required]` works
> 1. The **attribute** marks the property (a label).
> 2. A **framework** uses **reflection** to loop through the properties, find the label, and apply the rule.
> That is the same relationship used by ASP.NET Core validation, JSON attributes, routing, test discovery, and more.

---

## 5. What You Need to Know for Now

There's a ton that isn't covered here. It's only really important to know the **basics of attributes**. The main thing: **frameworks can use attributes to modify the behavior of our applications**. These become really important when talking about things like **ASP.NET Core**.

| Remember | Detail |
|---|---|
| Reflection | Inspect/use metadata at runtime (`GetType`, `GetProperties`, `GetValue`, `SetValue`, `Invoke`) |
| Attribute | Metadata label in `[...]`, class inherits from `Attribute` |
| Together | Reflection **reads** attributes; the framework **acts** on them |
| Attitude | Know they exist, look up details when needed |

---

## 6. Pitfalls

> [!warning] Watch out
> - **Thinking an attribute does something by itself.** It's inert until something reads it.
> - **Reflection by string name:** typos return `null` or throw at runtime. Use `nameof`.
> - **`GetProperty` returns `null`** for missing, non-public, or misspelled members. Check it.
> - **Default binding is public instance only.** Use `BindingFlags` for private or static members.
> - **Performance:** reflection in hot loops is slow. Cache `PropertyInfo` / `MethodInfo`.
> - **Accessing private members** breaks encapsulation and may break with refactoring.
> - **`ConstructorInfo.Invoke()` needs an argument** (`null` for none).
> - **`GetMethod` on overloaded names** can throw `AmbiguousMatchException`.
> - **Confusing named and positional attribute arguments.**
> - **Assuming `[Required(AllowEmptyStrings = false)]` changes anything** (it's already the default).
> - **Trimming / AOT:** code reachable only through reflection can be removed or unsupported.

---

## 7. Interview Section

### 7.1 Main question: "What is reflection? What are attributes, and how are they related?"

> [!quote] Say this (45-60 sec answer)
> "**Reflection** is the ability to inspect and manipulate the **metadata of code at runtime**: through the `Type` object I can discover a class's properties, methods and constructors, read and set values, invoke methods and even create instances, without knowing the type at compile time. It's mostly used by frameworks, like serializers, ORMs, dependency injection and test runners.
>
> **Attributes** are **metadata labels** you attach to code, like `[Required]` or `[HttpGet]`, and you can create your own by inheriting from `Attribute`. They don't do anything by themselves. A framework uses **reflection to read them**, for example `GetCustomAttribute`, and then adds behavior: validation, routing, serialization rules and so on.
>
> So reflection is the **reader** and attributes are the **labels** being read. The trade-offs are that reflection is slower, bypasses compile-time checks, and can break encapsulation, so I use it sparingly and cache what I look up."

### 7.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is reflection in one sentence?
> The ability to inspect and manipulate the metadata of your code (types, members) at runtime, including reading and setting properties, invoking methods and creating instances.

> [!question]- What is the difference between `typeof(T)` and `obj.GetType()`?
> `typeof(Person)` gets the `Type` at compile time without needing an object. `obj.GetType()` gets the **actual runtime type** of an existing object (which may be a derived class of the variable's declared type).

> [!question]- Why is reflection slower than normal code?
> Members are looked up and invoked dynamically instead of being bound at compile time, with extra checks and boxing. Caching the `PropertyInfo`/`MethodInfo` (or compiling a delegate) reduces the cost.

> [!question]- Give real examples of where reflection is used.
> JSON serializers reading object properties, EF Core mapping properties to columns, dependency injection finding constructors, ASP.NET Core model binding and validation, test frameworks discovering `[Fact]` methods, and plugin loading.

> [!question]- What is an attribute?
> A piece of metadata attached to code (class, method, property, parameter...) using `[...]` syntax. It inherits from `System.Attribute` and is read at runtime via reflection by frameworks that act on it.

> [!question]- Does `[Required]` validate anything by itself?
> No. It only marks the property. A validation framework reads the attribute through reflection and performs the check.

> [!question]- Positional vs named attribute arguments?
> Positional arguments map to constructor parameters (`[NamedThing("x")]`). Named arguments set public properties or fields (`[NamedThing(Name = "x")]`).

> [!question]- How do you create a custom attribute?
> Create a class (conventionally ending in `Attribute`) that inherits from `System.Attribute`, optionally with a constructor and properties, and optionally restrict targets with `[AttributeUsage]`.

> [!question]- How do you read an attribute at runtime?
> With reflection, for example `typeof(MyClass).GetCustomAttribute<MyAttribute>()` or `property.GetCustomAttribute<MyAttribute>()`.

> [!question]- How would you create an object using reflection?
> `Activator.CreateInstance(type)` (or the generic version), or find a `ConstructorInfo` and call `Invoke` with the arguments.

> [!question]- How does reflection access private members?
> By passing `BindingFlags.NonPublic` (plus `Instance` or `Static`) to methods like `GetProperties`, `GetField`, `GetMethod`. It works, but it breaks encapsulation and should be avoided in normal code.

> [!question]- Are attributes the same as decorators in other languages?
> Not quite. Decorators (e.g. in Python/JavaScript) wrap and change behavior. C# attributes are inert metadata: behavior only appears when something reads them.

### 7.3 Self-test (cover the answers)

- [ ] Define reflection and name the object you get from `GetType()`.
- [ ] Write code that prints all property names and values of any object.
- [ ] How do you set a property and invoke a method via reflection? What can be `null` along the way?
- [ ] Why doesn't `constructor.Invoke()` compile, and how do you fix it?
- [ ] Name four places frameworks use reflection.
- [ ] State three costs or risks of reflection.
- [ ] Why does an attribute do nothing by itself? Which piece makes it do something?
- [ ] Positional vs named argument: show both on `[NamedThing]`.
- [ ] Write a custom attribute and read it back with `GetCustomAttribute`.
- [ ] What is the default for `AllowEmptyStrings` on `[Required]`?

---

## 8. Quick Summary

```
REFLECTION    inspect/manipulate metadata at RUNTIME | System.Reflection | frameworks use it heavily
CORE TYPES    Type, PropertyInfo, MethodInfo, FieldInfo, ConstructorInfo, Assembly
KEY CALLS     GetType()/typeof() | GetProperties() | GetValue / SetValue | GetMethod().Invoke(obj, args) | Activator.CreateInstance
DEFAULTS      GetProperties = public instance only | use BindingFlags for private/static | missing member -> null
COSTS         slower | no compile-time safety (strings) | breaks encapsulation | trimming/AOT issues

ATTRIBUTE     metadata label [Something] | class inherits Attribute | name ends in "Attribute" (suffix optional)
ARGUMENTS     positional = constructor params | named = public properties (Name = value)
ON            classes, methods, properties, fields, parameters, assemblies... | [AttributeUsage] restricts targets
KEY IDEA      attribute = inert label | reflection READS it | framework ACTS on it
USES          [Required], [HttpGet], [ApiController], [Fact], JSON attributes, DataAnnotations
```

---

## 9. Related Notes
- [[CSharp - Delegates and Lambda Expressions]]
- [[CSharp - LINQ]]
- [[CSharp - Modifiers]]
- [[CSharp - Static vs Instance]]
- [[C# - System.Text.Json]]
- [[C# - ASP.NET Core Basics]]
- [[C# - Dependency Injection]]
