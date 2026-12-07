# Intersections of Types

An [intersection type](https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types) combines multiple types into one with the `&` operator. The resulting intersection type satisfies **all** the component types simultaneously.

```typescript
type IndividualContributor = {
  id: number;
  name: string;
  tasks: string[];
};

type Manager = {
  directReports: number[];
};

type GoodManager = IndividualContributor & Manager;

const hunter: GoodManager = {
  id: 1,
  name: "Hunter Backmann",
  tasks: ["Fixing Lane's B*llsh*t code", "Vibe Coding"],
  directReports: [2, 3, 4],
};
```

A `GoodManager` must have all the properties of both an `IndividualContributor` and a `Manager`. When you intersect object types, TypeScript merges their properties:

```typescript
type Point2D = {
  x: number;
  y: number;
};

type Point3D = Point2D & {
  z: number;
};

// Equivalent to:
// type Point3D = {
//   x: number;
//   y: number;
//   z: number;
// };
```

# The Never Type

In TypeScript, `never` represents a value that should never exist.

Consider:

```
function throwError(): never {
    throw new Error("Something went wrong");
}
```

Why does this function return `never`?

Because it never successfully returns a value. It always throws an exception.

Another example:

```
function infiniteLoop(): never {
    while (true) {
        // Never exits
    }
}
```

Again, the function never completes normally.

So, think of `never` as:

> A type representing something that cannot happen or a value that cannot exist.

In TypeScript, the [`never`](https://www.typescriptlang.org/docs/handbook/2/functions.html#never) type represents values that _can't_ occur... sounds useless, right?

**Well, it's not**. Take a look at this function that _should_ handle 3 cases:

```ts
function handleStatusCode(code: 200 | 404 | 500) {
  if (code === 200) {
    console.log("OK");
    return;
  }
  if (code === 404) {
    console.log("Not Found");
    return;
  }
  throw new Error(`Unknown status code: ${code}`);
}
```

But it only handles `200` and `404`! TypeScript isn't throwing any compiler errors, but we can configure it to do so! See, after each conditional, the type of `code` is narrowed down:

```ts
function handleStatusCode(code: 200 | 404 | 500) {
  if (code === 200) {
    console.log("OK");
    return;
  }
  // code is now 404 | 500
  if (code === 404) {
    console.log("Not Found");
    return;
  }
  // code is now 500
  throw new Error(`Unknown status code: ${code}`);
}
```

If we assign `code` to `never`, TypeScript will complain unless `code` has actually been narrowed down to _no possible values_.

```ts
function handleStatusCode(code: 200 | 404 | 500) {
  if (code === 200) {
    console.log("OK");
    return;
  }
  if (code === 404) {
    console.log("Not Found");
    return;
  }
  // Type '500' is not assignable to type 'never'.
  const err: never = code;
  return err;
}
```

And now it's fixed by simply handling every case properly:

```ts
function handleStatusCode(code: 200 | 404 | 500) {
  if (code === 200) {
    console.log("OK");
    return;
  }
  if (code === 404) {
    console.log("Not Found");
    return;
  }
  if (code === 500) {
    console.log("Internal Server Error");
    return;
  }
  // no errors! code is never
  const err: never = code;
  return err;
}
```

`never` is useful here not because we want to return an error, but because we want to prove that there are no remaining possibilities.

Think of it as asking TypeScript:

"After all my conditions, can you prove that there is absolutely nothing left to handle?"

If TypeScript says yes, your implementation is exhaustive. If it says no, it tells you which possible type you forgot to handle.

This becomes especially valuable when working with discriminated unions, state machines, API response types, and event handling.

# Intersecting Incompatible Types

What happens when we intersect types with overlapping properties?

```ts
type Saiyan = {
  name: string;
  powerLevel: number;
};

type Human = {
  name: string;
  age: number;
};

type SaiyanHuman = Saiyan & Human;
```

We get this `SaiyanHuman` type that's the equivalent of:

```ts
type SaiyanHuman = {
  name: string;
  powerLevel: number;
  age: number;
};
```

It merges the properties of both `Saiyan` and `Human`, and because `name` overlaps, it safely combines the two types and appears once in the resulting type.

## When Things Go Wrong

What happens if the `name` field were incompatible types? For example:

```ts
type Saiyan = {
  name: "goku" | "vegeta";
  powerLevel: number;
};

type Human = {
  name: "krillin" | "yamcha";
  age: number;
};

type SaiyanHuman = Saiyan & Human;
```

Now the `name` property can't possibly satisfy both! Humans must be `krillin` or `yamcha`, and Saiyans must be `goku` or `vegeta`. So, the `name` property in `SaiyanHuman` becomes `never`, which in turn makes the _entire_ `SaiyanHuman` type `never`.

```ts
// Type '{}' is not assignable to type 'never'
const theLaneagen: SaiyanHuman = {};
```

It's TypeScript saying, "Hey, the SaiyanHuman type is impossible, do something else." Most of the time, the solution here is to redesign your types to avoid incompatible intersections and _make sense_.
# Intersections vs. Unions

So we've covered how [unions](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types) (`|`) and [intersections](https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types) (`&`) are both used to smoosh types together... but which should you use?

## Unions

- Use the `|` operator (suspiciously similar to the logical OR operator)
- Widen the resulting type (more possible values)
- Useful for modeling mutually exclusive options or states
## Intersections

- Use the `&` operator (like logical AND)
- Narrow the resulting type (fewer possible values)
- Useful for combining multiple constraints or adding _more_ required properties to existing types
    

```ts
type Human = {
  name: string;
  age: number;
};

type Elf = {
  name: string;
  ears: "pointy";
};

// Must have name, age, and pointy ears
type ElfHuman = Human & Elf;

// Must have name (shared between Human and Elf)
// Can have either age or ears (or both)
type ElfOrHuman = Human | Elf;
```

- Use unions to say your type is "this OR that"
- Use intersections to say your type is "this AND that", or sometimes more simply, "this with the additional properties of that"
    
# Super Set Unions

So we know we can drastically narrow a primitive type like "number" by using a union of literal types. For example, maybe only 3 error codes are valid:

```typescript
type ErrorSlugs = "OK" | "NOT_FOUND" | "INTERNAL_ERROR";
```

This works great if these are the only valid error codes, but what if:

1. Any string can be used as an error slug
2. "OK", "NOT_FOUND", and "INTERNAL_ERROR" are the most common values and we like to have them show up in autocomplete

TypeScript has a hacky way for us to express this: super set unions.

```typescript
type ErrorCodes = "OK" | "NOT_FOUND" | "INTERNAL_ERROR" | (string & {});
```

You might be wondering,

> "Why wouldn't I just use `string` - the set of allowed values is the same?"

And you're right, but there's one subtle difference. By adding `(string & {})`, TypeScript won't change which values are _allowed_. Any string is _allowed_. But it will _still give us autocomplete_ in our editor for the values "OK", "NOT_FOUND", and "INTERNAL_ERROR".

**The important takeaway:**
`string & {}` doesn't make the type more restrictive than `string`. Its purpose is to prevent TypeScript from collapsing the union into plain `string`, preserving useful literal suggestions in editors such as VS Code.
