# Narrowing Types

[**Type narrowing**](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the simple process of making a type more and more specific as you write your code. As a _general rule_ (don't abuse it, for the love...) the more specific your types, the better. With narrower types:

- Your editor tooling will be more helpful
- Your code will self-document much better
- You'll catch more errors at compile time.
## Conditional Narrowing

One of the coolest features of TypeScript is how smart it is about recognizing how types are being narrowed in "regular" code. For example:

```typescript
type WitcherCharacter = {
  type: "witcher";
  name: string;
  magicPower: boolean;
};

type StarWarsCharacter = {
  type: "star-wars";
  name: string;
  forceSensitive: boolean;
};

type Character = WitcherCharacter | StarWarsCharacter;

function fight(player1: Character, player2: Character) {
  if (player1.type === "witcher" && player2.type === "witcher") {
    // I don't need to type cast (convert)
    // player1 and player2 to WitcherCharacter - TypeScript
    // does that automatically because this branch of the
    // conditional narrows the type
    fightWitcher(player1, player2);
  } else if (player1.type === "star-wars" && player2.type === "star-wars") {
    // same thing here
    fightStarWars(player1, player2);
  } else {
    throw new Error("Can't fight characters from different universes");
  }
}

function fightWitcher(player1: WitcherCharacter, player2: WitcherCharacter) {
  // witcher specific logic
}

function fightStarWars(player1: StarWarsCharacter, player2: StarWarsCharacter) {
  // star wars specific logic
}
```

# Unknown Type

We've talked about the [`any`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#any) type in TypeScript, and how it can represent anything - it's the "widest" type.

The [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) type can be used for similar purposes, but it's a much safer alternative because it _forces_ you to explicitly assert the type before using it in a specific way.

## The "any" Problem

The `any` type basically turns off TypeScript's type checking:

```typescript
function processData(data: any) {
  // TypeScript allows this even though it might crash
  console.log(data.toLowerCase());

  // TypeScript allows this too - it's like we're using plain JavaScript
  return data.nonExistentMethod();
}

// No errors when calling the function
processData(42); // Will crash at runtime
```

As we talked about earlier, when you take plain JavaScript code and run it through TypeScript tooling, almost everything is `any` by default.

## The "unknown" Solution

The `unknown` type doesn't allow that kind of tomfoolery:

```typescript
function processData(data: unknown) {
  // Error: 'data' is of type 'unknown'
  console.log(data.toLowerCase());

  // Error: 'data' is of type 'unknown'
  return data.nonExistentMethod();
}
```

With `unknown`, you can still assign any value to it (e.g. call this function with any value), but you can't _use_ that value in a meaningful way without first checking its type:

```typescript
function processData(data: unknown) {
  // We do a type assertion
  if (typeof data === "string") {
    // Now TypeScript knows data is a string
    console.log(data.toLowerCase());
    return data;
  }
  if (typeof data === "number") {
    // Now TypeScript knows data is a number
    return data * 2;
  }

  // Throw an error for other types
  // that we can't handle
  throw new Error("Expected string data");
}
```

## When to Use `unknown`

Unknown is a _fantastic_ alternative to `any` when it comes to dealing with values that are coming into your program from the outside world (e.g. user input, API responses, etc.). It forces you to add type checks at that I/O boundary so that you can then be confident working with the data _inside_ your program.
# Narrowing Using In

The [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in) operator checks if a property exists in an object, which is fantastic for type narrowing in object literals.

```typescript
type TextMessage = {
  content: string;
  sentAt: Date;
};

type ImageMessage = {
  caption: string;
  sentAt: Date;
};

type VideoMessage = {
  duration: number;
  sentAt: Date;
};

type Message = TextMessage | ImageMessage | VideoMessage;

function displayMessage(message: Message) {
  if ("content" in message) {
    // TypeScript knows this is a TextMessage
    // because it's the only one with a 'content' property
    console.log(`Text content is: ${message.content}`);
  } else if ("caption" in message) {
    // TypeScript knows this is an ImageMessage
    // because it's the only one with an 'caption' property
    console.log(`Image caption is ${message.caption}`);
  } else {
    // TypeScript knows this is a VideoMessage because
    // it's the only other option
    console.log(`Video length is ${message.duration}`);
  }
}
```

## Discriminated Unions vs. 'in' Checks

You might have noticed that this kind of logic feels _very_ similar to using discriminated unions, and you're correct. Here's the same types with an explicit discriminant property:

```typescript
type TextMessage = {
  kind: "text";
  content: string;
  sentAt: Date;
};

type ImageMessage = {
  kind: "image";
  caption: string;
  sentAt: Date;
};

type VideoMessage = {
  kind: "video";
  duration: number;
  sentAt: Date;
};
```

My recommendation is to prefer a discriminated union when you have full control of the types, but if you're using types from a library or package, or have another reason you don't want extra properties, the `in` operator is a great alternative.
# Type Predicates

Sometimes the built-in type guards ([`typeof`](https://www.typescriptlang.org/docs/handbook/2/typeof-types.html), [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof), etc.) aren't enough.

TypeScript allows you to create your own type guards using [**type predicates**](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates). We do that by creating a function that:

- Accepts a wide type that we want to narrow
- Returns a boolean indicating if the value is of the desired type
- Uses the type predicate syntax `value is Type` in the return type

For example, here's a function that reports if a value is a string:

```typescript
function isString(value: unknown): value is string {
  return typeof value === "string";
}

function processValue(value: unknown) {
  if (isString(value)) {
    // TypeScript knows value is a string here
    console.log(value.toUpperCase());
  }
}
```

For simple stuff like this, we could have just inlined the `typeof` check:

```ts
function processValue(value: unknown) {
  if (typeof value === "string") {
    // TypeScript knows value is a string here
    console.log(value.toUpperCase());
  }
}
```

But type predicates become really useful when the logic to check the type is a bit more complex. So we have a situation where one type, in this case, the `ManagerAdmin` type, shares properties with both other types:

```typescript
interface ManagerAdmin {
  accessLevel: number;
  numEmployees: number;
}

interface Admin {
  accessLevel: number;
  payrollDate: Date;
}

interface Manager {
  numEmployees: number;
}
```

We can encapsulate the slightly more complex logic in a type predicate function:

```typescript
function isManagerAdmin(
  boss: ManagerAdmin | Admin | Manager,
): boss is ManagerAdmin {
  return "numEmployees" in boss && "accessLevel" in boss;
}
```

```ts
// boss is a `ManagerAdmin | Admin | Manager`
if (isManagerAdmin(boss)) {
  // TypeScript knows boss is a ManagerAdmin here
  console.log(`Managing ${boss.numEmployees} employees`);
}
```
# Exhaustive Checks

If you've ever heard a Rust enjoyer (and let's be honest, if you know one, you've heard from them) talk about how great the [Rust programming language](https://www.rust-lang.org/) is, you've probably heard them mention "pattern matching" and "exhaustive checks".

To be fair, it's a pretty cool idea. Say we have this union type:

```ts
type Notif = "email" | "sms" | "push";
```

and we have this function that uses it:

```ts
function sendNotification(notif: Notif) {
  switch (notif) {
    case "email":
      return "Sending email";
    case "sms":
      return "Sending SMS";
    case "push":
      return "Sending push notification";
  }
  return "Unknown notification type";
}
```

This might be a very reasonable way to write JavaScript code, but that final `return "Unknown notification type";` is actually redundant in good TypeScript code. The `switch` statement is exhaustive, and TypeScript is smart enough to know that `return "Unknown notification type";` is actually unreachable code, and will give us a compiler error (assuming we have configured `tsc` to do so)!

_Design your types so that you get these kinds of useful errors._
# Guard Clauses

Guard clauses (a fancy way of saying "early returns") are my favorite way to quickly narrow types within a function. Peak production TypeScript code is often riddled with `undefined` and `null` types due to the nature of I/O and external APIs, so this is a classic pattern:

```typescript
function processName(name: string | null | undefined) {
  if (name === null || name === undefined) {
    return "";
  }
  // TypeScript knows name is a string here
  return name.toUpperCase();
}
```

Now, an empty string keeps processName's behavior straightforward, (always returning a string), but depending on your use case, it might make more sense to throw an error instead:

```typescript
function processName(name: string | null | undefined) {
  if (name === null || name === undefined) {
    throw new Error("Name is required");
  }
  // TypeScript knows name is a string here
  return name.toUpperCase();
}
```

Interestingly, throwing an error still narrows the type, but it doesn't change the function signature - this function still just returns a string. That's because errors in JavaScript and TypeScript are a control flow mechanism, not a type mechanism, so you do just kind of need to be aware, "hey this function can throw, I need to handle that".

In cases where my program won't break on an empty string, I might just coalesce to an empty string instead of throwing an error. This happens all the time with optional fields in web apps.

**Example**
```typescript
export type UserFeedback = {
  email?: string;
  rating?: number;
};

export function handleFeedback(feedback: UserFeedback) {
  if (!feedback.rating || !isValidRating(feedback.rating)) {
     return `Give a rating between 1 and 5.`; 
  }

  if (!feedback.email || !getEmailUsername(feedback.email)) {
     return "Provide a valid email address."; 
  }

  return `Thanks, ${getEmailUsername(feedback.email)}! Rating: ${ratingToString(feedback.rating)}`;
}

function getEmailUsername(email: string): string {
  const atIndex = email.indexOf("@");
  return atIndex !== -1 ? email.slice(0, atIndex) : email;
}

function isValidRating(rating: number): rating is 1 | 2 | 3 | 4 | 5 {
  return (
    rating === 1 || rating === 2 || rating === 3 || rating === 4 || rating === 5
  );
}

function ratingToString(rating: 1 | 2 | 3 | 4 | 5): string {
  switch (rating) {
    case 1:
      return "Very Bad";
    case 2:
      return "Bad";
    case 3:
      return "Average";
    case 4:
      return "Good";
    case 5:
      return "Excellent";
  }
}
```
# Type Assertion

Sometimes you know more about a value's type than TypeScript does... it's rare but it happens. The [`as` keyword](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions) is the "trust me, bro" of TypeScript.

In the Boot.dev codebase, we have some places where we _know_ a query parameter is a `string`, but [`Vue`](https://vuejs.org/) (our front-end framework) uses `string | string[]` for query params... which makes sense because query params can be arrays, but we know in many cases (because our back-end controls this) that it's always a string.

So, we have something like this:

```typescript
// Property 'toLowerCase' does not exist on type 'string | string[]'
const userId = route.query?.userId.toLowerCase();
```

But _we_ know it's never an array, so we just use `as string` to do this:

```ts
const userId = (route.query?.userId as string).toLowerCase();
```

We also capture values that come across the network as `unknown` and then use `as` to assert them into the shape we expect a given network response to be:

```typescript
type User = {
  id: string;
  name: string;
};

async function getUserRaw(userId: string): Promise<unknown> {
  const response = await fetch(`/api/users/${userId}`);
  return response.json();
}

export async function getUser(userId: string) {
  const data = await getUserRaw(userId);
  // here data is still just "unknown"
  // so we assert it to a User type
  return data as User;
}
```

## Angle Bracket Syntax

There is an alternative syntax for type assertions using angle brackets and the type before the value:

```typescript
const userIdRaw = <string>route.query?.userId;
const userId = userIdRaw.toLowerCase();
```

## When to Do Type Assertions

- **I try to avoid them**. I'd rather use actual conditional narrowing over assertions unless I'm extremely confident. Conditional narrowing is safer because it doesn't involve assumptions.
- I prefer the `as` syntax over the angle bracket syntax. It's clearer, easier to read, and easier to write.

```typescript
export type OrderData = {
  id: string;
  accountType: "free" | "premium";
  amount: number;
  contact: {
    email: string;
    phone: string;
  };
};

export function handleSuccessfulOrder(orderResponse: unknown): string {
  const { accountType, contact } = orderResponse as OrderData;

  let welcome: string;
  switch (accountType) {
    case "free":
      welcome = "Welcome to Support.ai!";
      break;
    case "premium":
      welcome = "Thanks for giving us money!";
      break;
  }

  return `To ${contact.email}: ${welcome}`;
}
```
# Double Assertion

TypeScript won't allow you to assert absolute nonsense:

```typescript
const num = 42;

// Error: Conversion of type 'number' to type
// 'string' may be a mistake because neither
// type sufficiently overlaps with the other.
const str = num as string;
```

The `number` and `string` types have no overlap, making this assertion likely to be a mistake, so TypeScript complains. We _can_ get around this with a double assertion:

```typescript
const id = 42;

// This works - but is very unsafe!
const userId = id as unknown as string;

// Now TypeScript treats this as a string
console.log(userId.toUpperCase());
// Compiles, but still CRASHES at runtime!
```

I've never used this in production code. If you see this in the wild, pray that the author was a 100x engineer that knew what they were doing.
# Non-Null Assertion

It's common for TypeScript libraries to assume that a value can be `null` or `undefined` even when _you_ know it can't be. You can assert that it's not with the [non-null assertion (`!`)](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html#non-null-assertion-operator) operator. It tells the compiler that a value cannot be `null` or `undefined`, even when the type system thinks it _might_ be.

```ts
// assume getCleanedText returns a string | null
import { getCleanedText, sendText } from "./text-utils";

const cleanedText = getCleanedText("some text");
// cleanedText is string | null
// but we know that it's not null because we passed in a valid string

// sendText expects a string, so we use a non-null assertion
sendText(cleanedText!);
```

You'll also see this fairly often when working with optional properties that you know exist:

```typescript
interface User {
  id: string;
  name?: {
    first: string;
    last: string;
  };
}

// we don't control the User type (it's imported from a library)
// but we know that we always use the `name` property
sentText(user.name!.first);
```

The same rules-of-thumb as `as` assertions apply here imo. Only use non-null assertions when you're crazy-confident that the value can't be `null` or `undefined`. Just use a conditional guard clause if there is any uncertainty. This is always safer, albeit more verbose:

```typescript
function sendTextSafely(text: string | null) {
  if (text === null) {
    throw new Error("Text is required");
  }
  sendText(text);
}
```