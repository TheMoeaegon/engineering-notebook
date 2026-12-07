# Tuples

A [**tuple**](https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types) is a special kind of array where each position has a **specific, known type**.

```typescript
const nameAndAge: [string, number] = ["Rose Tyler", 24];
```

The existence of tuples in TypeScript has me using them where I _never_ would have used an array in JavaScript. The fact that the length is fixed and the type of index is known makes them _much_ more safe to use for small collections.

## Be Explicit With Tuples

You need to provide explicit typing with tuples! This is a tuple:

```ts
// [string, number]
const nameAndAge: [string, number] = ["John Jones", 104];
```

But if we remove the type, it's inferred as an array of `string | number`:

```ts
// (string | number)[]
const nameAndAge = ["Martha Jones", 24];
```

With a `(string | number)[]` you can do this:

```ts
const nameAndAge = ["Martha Jones", 24];
nameAndAge[1] = "Donna Noble";
```

But with a tuple, TypeScript will provide an error (which is probably what you want). So, always explicitly type your tuples!

```ts
const nameAndAge: [string, number] = ["Martha Jones", 24];
// Error: Type 'string' is not assignable to type 'number'.
nameAndAge[1] = "Donna Noble";
```

# Readonly

Tuples in TypeScript are (guh) still arrays under the hood, so counterintuitively you _can_ still push to them and pop from them. This is a bit of a gotcha, tuples in most languages are fixed length.

Getting out-immutable'd by Python is a sad state of affairs.

```ts
const nameAndAge: [string, number] = ["Martha Jones", 24];
nameAndAge.push("Donna Noble");
```

So you still need to be careful about underlying array length... that is, unless you use [`readonly`](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes-func.html#readonly-and-const) tuples, which is really the only way I use tuples.

```ts
const nameAndAge: readonly [string, number] = ["Martha Jones", 24];
// Error: Property 'push' does not exist on type 'readonly [string, number]'.
nameAndAge.push("Donna Noble");
```

Much better! I use `readonly` any time I possibly can, it's kinda like using `const` over `let` whenever possible. However, keep in mind that `readonly` is TypeScript specific, which means it's enforced at compile time, but not at runtime (like `const` is).
# Destructuring Tuples

Sometimes tuples are also useful when you want to return multiple values from a function (which is impossible in JS/TS), but you don't want to create a new object type just to do so. A tuple, along with destructuring, is a handy way to return "positional" data.

```typescript
function getName(fullName: string): [string, string] {
  const parts = fullName.split(" ");
  return [parts[0], parts[1]];
}

const [firstName, lastName] = getName("Frodo Baggins");
```

## Nested Destructuring

There's nothing stopping you from destructuring nested tuples and objects all at once. Use this example to answer the question:

```typescript
type UserWithAddress = [string, { city: string; country: string }];

const userData: UserWithAddress = [
  "Aragorn",
  { city: "Minas Tirith", country: "Gondor" },
];

const [userName, { city, country }] = userData;
console.log(city);
// ?
```

# Named Tuples

To be fair, position-based access isn't very descriptive. Luckily, you can **label tuple elements** (sometimes called "named tuples"). So, instead of this:

```typescript
type UserData = [string, number, boolean];
```

We can do this:

```ts
type UserDataLabeled = [name: string, age: number, isAdmin: boolean];
```

Labels make your code more "self-documenting".

You might hear people say "there's no such thing as self-documenting code". Those people are just mad because they write terrible code. If you name things well and keep things simple, you'll still need comments _occasionally_, but you won't need them as _often_.

When you hover over a variable in your editor, you'll see names instead of just positions:

```typescript
// Your editor shows the full type:
// [name: string, age: number, isAdmin: boolean]
function getUser(): UserDataLabeled {
  return ["Frodo", 33, false];
}
```

## Labels Are Just Documentation

The labels are quite literally just names for the TypeScript tooling, they don't change how the values are accessed. Say I have a named tuple like this:

```typescript
const user: [name: string, age: number] = ["Bilbo", 111];
```

And then I try to destructure in reverse order:

```typescript
const [age, name] = user;
console.log(age); // "Bilbo"
console.log(name); // 111
```

The variable names I choose when destructuring _don't matter_: **only the positions do**.

# Optional Elements in Tuples

Like object properties, you can make tuple elements optional using the `?` modifier:

```typescript
type HttpResponse = [statusCode: number, data: string, error?: string];

// Both of these work!
const successResponse: HttpResponse = [200, "Success!"];
const errorResponse: HttpResponse = [404, "", "Resource not found"];
```

## Optional Values Are Last

Similar to optional function parameters, all required elements must come before optional elements. This does _not_ work:

```ts
type HttpResponse = [statusCode: number, data?: string, error: string];
```

But this does:

```ts
type HttpResponse = [statusCode: number, data?: string, error?: string];
```

## Optional Types Are Potentially Undefined

All optional elements are automatically unioned with `undefined`.

```typescript
type UserInfo = [name: string, age: number, address?: string];

function handleUserInfo(user: UserInfo) {
  const [name, age, address] = user;
  // name: string
  // age: number
  // address: string | undefined
}
```

Personally when I have a bunch of optional properties, I prefer to just use an object type most of the time. I'm less worried about length checks and such with objects.
# Tuple Rest Elements

TypeScript allows tuples to have a variable number of elements of a specific type using **rest elements**. This is nice when you want a tuple to have a fixed-length beginning but a flexible-length ending:

```typescript
// A tuple with a rest element
type NameAndScores = [string, ...number[]];

// All of these are valid
const nameAndScores: NameAndScores = ["Alphonse", 69, 420, 300];
const nameAndScores: NameAndScores = ["Winry", 42];
const nameAndScores: NameAndScores = ["Edward"];
```

This idea of flexibly sized tuples honestly barely feel like tuples to me... it feels like arrays with some type constraints... but I digress.

One great use case for rest elements would be to model a command line argument pattern:

```typescript
type Command = [name: string, ...args: string[]];

const gitCommit: Command = ["git", "commit", "-m", "Add new feature"];
const npmInstall: Command = ["npm", "install", "typescript"];

// Function that handles commands
function executeCommand([cmd, ...args]: Command) {
  console.log(`Executing ${cmd} with arguments: ${args.join(", ")}`);
}
```

It says "I _need_ a command string, but everything after that is optional". Pretty neat. Remember, the whole point of a great type system is to more accurately (and narrowly) model the valid states of your program.