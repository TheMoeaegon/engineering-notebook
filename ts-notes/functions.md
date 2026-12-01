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