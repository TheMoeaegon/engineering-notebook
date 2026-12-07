# Unions

[Union types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types) use the pipe symbol (`|`) and allow you to specify that a value can be _one of several_ types.

```typescript
// userId is a string OR a number
let userId: string | number;
userId = "user_42";
userId = 42;
```

Unions are perfect for when a value could be one of several types. One _really cool_ thing about TypeScript is that conditional checks actually change the type of a variable. This is called "type narrowing". Take a look:

```typescript
function safeSquare(val: string | number): number {
  if (typeof val === "string") {
    val = parseInt(val, 10);
  }
  // now val is only a number
  return val * val;
}

let result = safeSquare("5");
console.log(result);
// 25

result = safeSquare(5);
console.log(result);
// 25
```
## Optional Parameters

You can specify function parameters as _optional_ with a question mark (`?`) after the name:

```typescript
function greet(name: string, title?: string): string {
  if (title) {
    return `Hello, ${title} ${name}!`;
  }
  return `Hello, ${name}!`;
}

greet("Gandalf");           // "Hello, Gandalf!"
greet("Gandalf", "Wizard"); // "Hello, Wizard Gandalf!"
```

There are two rules to keep in mind:

1. Optional parameters must come **after** all required parameters. For example, this code won't compile:

```typescript
// Error: Required parameter cannot follow optional parameter
function greet(title?: string, name: string): string {
  // ...
}
```

2. Optional params have an `undefined` automatically unioned on the specified type. If the value is omitted, it's `undefined` instead of the specified type.

```typescript
function greet(name: string, title?: string): string {
  // inside the function, title
  // is a string | undefined
}
```

## Default Parameters

Default parameters provide fallback values for arguments that callers can omit.

```typescript
function newCharacter(name: string, role: string = "warrior"): string {
  return `${name} is a ${role}`;
}

console.log(newCharacter("Gandalf"));
// Gandalf is a warrior
console.log(newCharacter("Gandalf", "wizard"));
// Gandalf is a wizard
```

When you use default parameters, you do _not_ need to mark the parameter as optional by using `?`. When using a default value, the parameter type can be automatically inferred, so don't specify it:

```typescript
function countdown(start = 10): void {
  // start is a number
  console.log(`Counting down from ${start}...`);
}
```

...well, unless you need to _widen_ the type.
## Literal Types

Many other statically typed languages (including Go) don't have nearly as extensive and powerful type systems as TypeScript. It should be obvious because it's in the name, but TypeScript truly has a massive type system.

[Literal types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types) are incredibly powerful for narrowing the possible values of a variable.

- A string can have an infinite number of values.
- A number can have an infinite number of values.
    
So what if we want to declare a "direction" variable?

```typescript
function move(direction: string) {
  // Implementation...
}
```

This kinda sucks... direction can be any string! To be fair, in many languages enums are used to solve this problem. And while TypeScript does have enums, which we'll cover later, literal types are a more lightweight solution. A literal value can be used as a type:

```ts
function move(direction: "north") {
  // Implementation...
}
```

Now `direction` can _only_ be "north"!
## Value Unions

Take another look at our last example of a literal type:

```typescript
function move(direction: "north") {
  // Implementation...
}
```

To make it a bit more useful, let's combine that idea with a union type:

```typescript
function move(direction: "north" | "south" | "east" | "west") {
  // Implementation...
}
```

And then let's refactor it to make a new "Direction" type that we can reuse:

```typescript
type Direction = "north" | "south" | "east" | "west";

function move(direction: Direction) {
  // Implementation...
}
```

## Template Literal Types

This is one of the more unhinged features of TypeScript (at least in my opinion), but it is really cool and insanely powerful when you find a good use case for it.

Remember literal types and type unions?

```ts
type Class = "wizard" | "warrior" | "rogue";
```

Well, you can also create literal types using string templates:

```ts
type Hero = `elf ${Class}`;
```

The type of `Class` expands _automatically_ to the possible values, so the above is the same as:

```ts
type Hero = "elf wizard" | "elf warrior" | "elf rogue";
```

You can also get crazy and combine all the combinations of two types:

```ts
type Class = "wizard" | "warrior" | "rogue";
type Race = "elf" | "human" | "dwarf";
type Hero = `Hero: ${Race} ${Class}`;
// Hero: elf wizard | Hero: elf warrior | Hero: elf rogue | Hero: human wizard | Hero: human warrior | Hero: human rogue | Hero: dwarf wizard | Hero: dwarf warrior | Hero: dwarf rogue
```

You can also create types that enforce a simple pattern match. For example:

```ts
type LogRecord = `${string}: ${number}`;

// this is valid because it's a string followed by a colon and a number
const criticalErr: LogRecord = "CRITICAL: 69";

// these are all invalid
const criticalErr: LogRecord = "CRITICAL 92";
const criticalErr: LogRecord = "CRITICAL: 92a";
const criticalErr: LogRecord = "92: CRITICAL";
```

**Example**
Support.ai needs a standardized logging system where each log message must have a specific format to ensure consistent parsing and indexing.
```typescript
export type LogLevel = "info" | "warn" | "error";
export type LogSourceType = "api" | "database" | "auth";
export type LogMessage = `${LogLevel}: ${string}`
export type LogSource = `${LogSourceType}_${number}`

export function createLogEntry(message: LogMessage, source: LogSource): string {
  return `[${source}] LOG - ${message}`;
}
// output: [database_101] LOG - info: Data backup completed
```

