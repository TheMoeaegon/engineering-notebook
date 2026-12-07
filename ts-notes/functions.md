# Functions

## Function Type Syntax

One of the most useful places for explicit types is in function signatures. For example:

```typescript
function createMessage(name: string, a: number, b: number): string {
  return `${name} scored ${a + b}`;
}
```

The `: type` after each parameter specifies that parameter's type, and the `: type` after _all_ the parameters specifies the return type. It works the same way with arrow functions:

```typescript
const createMessage = (name: string, a: number, b: number): string => {
  return `${name} scored ${a + b}`;
};
```

## Inferred Return Types

So you know how we discussed that:

```ts
const myPowerLevel = 9000;
```

Is better TypeScript than:

```ts
const myPowerLevel: number = 9000;
```

What follows is a bit of personal opinion, but I think the same is _generally_ true for function _return_ (not parameter) types.

Instead of this:

```ts
function divide(a: number, b: number): number {
  return a / b;
}
```

We can write this:

```ts
function divide(a: number, b: number) {
  return a / b;
}
```

And TypeScript infers the output type as `number`.
# Void

The TS-specific [`void`](https://www.typescriptlang.org/docs/handbook/2/functions.html#void) type represents the return value of functions that _don't_ return a value.

```ts
function logMessage(message: string): void {
  console.log(message);
  // nothing is returned here!
}
```

In JavaScript, a function without a `return` statement returns `undefined` by default... but that's kinda vague. TypeScript uses the `void` keyword to indicate that truly _nothing_ is returned.

In other words, `void` more explicitly communicates the _intent_ that a function returns _nothing_.
# Function Types

Functions themselves are values in JavaScript (and by extension, TypeScript), which means they must also have a type, right? You might think:

> Oh, easy. They're probably some "`function`" type.

Not so fast. Function types are much more specific than that. In TypeScript, a function's type includes information about its parameters and return value.

## Defining Function Types

The syntax for a function type looks like this:

```ts
(param1: type1, param2: type2, ...) => returnType
```

For example, a function that takes two numbers and returns a number:

```ts
(a: number, b: number) => number;
```

and both of these functions are of that type:

```ts
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
```

# Type Alias

It can get _really_ cumbersome to write out long custom types whenever you want to use them. For example, maybe we have a function that accepts another function as input. Let's use a totally make-believe example, something that sets a timeout:

```ts
function setLoggerTimeout(
  loggerCallback: (s1: string, s2: string) => string,
  delay: number,
) {
  // do something
}
```

That's a nasty function signature... let's use the [`type` keyword](https://www.typescriptlang.org/docs/handbook/declaration-files/by-example.html#reusable-types-type-aliases) instead to create a type alias:

```ts
type LoggerCallback = (s1: string, s2: string) => string;
```

Now anytime we need to use _this specific kind_ of function (one that accepts two strings and returns a string), we can just use `LoggerCallback`:

```ts
function setLoggerTimeout(loggerCallback: LoggerCallback, delay: number) {
  // do something
}
```

Muuuuuch better! It's easy to read and reusable! Why is that important? It's less prone to copying errors as we use it in other places in our code. And in the future, if we want to change it, we only have to modify the type declaration rather than everywhere it's used.
# Importing Types

With certain TypeScript configurations you _can_ import types directly from a module:

```ts
import { User, Post } from "./models";
```

But it's much safer and _more efficient_ to use the `import type` syntax:

```ts
import type { User, Post } from "./models";
```

This way TypeScript _knows_ that you're only importing types, and it can drop the imports so they don't generate extra JavaScript code when your project is compiled. This means a smaller final **bundle size**. This syntax also works:

```ts
import { type User, type Post } from "./models";
```

But personally I prefer the first one. It's more concise and keeps all my type imports in one place.