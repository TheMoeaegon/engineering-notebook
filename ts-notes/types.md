# Learn Typescript
[TypeScript](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) adds static typing to JavaScript, catching many kinds of bugs before your code even runs.

## Basic Types 
TypeScript adds type annotations to JavaScript variables using a `:` followed by the type. The most common primitive types are:

```ts
const bootupMessage: string = "starting server...";
const port: number = 3000;
const isOnline: boolean = true;
const noValue: null = null;
const notDefined: undefined = undefined;
```

If a value doesn't match its type, the TypeScript compiler reports an error:

```ts
const bootupMessage: string = 123;
// Error: Type 'number' is not assignable to type 'string'.
```

## Type Inference

[Type inference](https://www.typescriptlang.org/docs/handbook/type-inference.html) lets TypeScript determine a variable's type _from its value_, so we actually don't need to write obvious annotations:

```ts
// explicit (unnecessary)
const bootupLog: string = "starting server...";

// inferred (preferred)
const bootupLog = "starting server...";
```

Both versions are type-safe, but the inferred version is shorter!

## Why Typescript?

- Catches a ton of bugs and errors at compile time (fact)
- Makes your code more readable and maintainable (imo)
- Makes it easier to refactor and scale your codebase (imo)

> [!NOTE]
> Typescript is more like linter. A linter is a tool that automatically analyzes your code and warns you about potential errors, style issues, or bad patterns before you run it.

## What is Typescript?

TypeScript is a _language_, but the official _implementation_ of TypeScript is the [TypeScript compiler](https://code.visualstudio.com/docs/typescript/typescript-compiling), `tsc`. Its job is simple: take TypeScript code, ensure it's valid, and then compile it into JavaScript code.

TypeScript is _not_ supported natively by most JavaScript engines, so it needs to be compiled into equivalent JavaScript code before it can be run. This interesting fact, that TypeScript code is only type-checked _before_ it's run, has led to an interesting philosophical question:

> Is TypeScript basically just a really good [linter](https://en.wikipedia.org/wiki/Lint_\(software\))?

And honestly... _yeah, I think so_. I get it, technically it does a _lot_ more than your standard linter, but from a practical perspective, its primary benefit is to do static analysis on your _almost-JavaScript_ code and catch bugs before they happen.
### Compiled to... JavaScript?

TypeScript is interesting in that it's "compiled", but not in the traditional (compiled to binary) sense. Instead, it's compiled to JavaScript. So it's not really compiled for _performance_ reasons, but rather for _compatibility_ reasons.

**The goal of TypeScript is to write JavaScript code that's easier to work with**.

## Any

Okay, so we know TypeScript's _purpose_ is to add static types to JavaScript, and we know all JavaScript is valid TypeScript.

In practical terms, what that means is when you compile plain JavaScript code using `tsc`, your codebase is _full_ of [`any`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#any) types.

The `any` type is exactly what it sounds like - a type that can be anything. The purpose of types, really, is to _narrow down_ the possible values that a variable can hold. From that perspective, `any` is the most _useless_ type because it doesn't narrow anything down at all! But it's important because it allows you to _opt out_ of type-checking for a variable.

The `any` type is super useful when you migrate an existing JavaScript codebase to TypeScript. The (very simplified) process is:

1. Change file extensions from `.js` to `.ts`
2. Get `tsc` running without errors (often works out of the box, due to `any`)
3. Slowly over time, replace `any`'s with more specific types