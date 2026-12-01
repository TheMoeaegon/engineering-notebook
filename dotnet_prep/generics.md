## Generics

**Generics let you write a class or method that works with different types while keeping compile-time type safety.**  It is a way to define classes, methods, and interfaces with a placeholder for the type of data they operate on. This allows for more flexible and reusable code, as you can define a generic class or method once and use it with any data type without losing information about the type.

### Relation of generics and collections?
Collections store groups of values; **generics let a collection specify what type of values it can store**.

For example, `List<string>` means “a list of strings.” The generic type parameter `string` tells the compiler what belongs in the collection:

```
var names = new List<string>();
names.Add("Mira"); // OK
// names.Add(42);   // Compile-time error
```

A handy way to remember it: **collection = container; generic type = what the container holds.** Not every generic is a collection, though—methods and other types can also use generics.

For an interview, we could say: “Generic collections let us store a specific type of item and get compile-time type safety.” Not every collection is generic, though—older collections such as `ArrayList` can hold different types.

> [!NOTE] 
> **Generic collections** are collection types that use type parameters to specify what they hold. For example, `List<string>` stores strings, and `Dictionary<int, string>` stores integer keys paired with string values. This lets the same collection type work with different types while the compiler checks that each collection is used consistently.

### How Generic enable polymorphism?
