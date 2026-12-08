# Enums

[Enums](https://www.typescriptlang.org/docs/handbook/enums.html) are a set of defined constants. The simplest form of enum is a numeric enum:

```typescript
enum Direction {
  North, // 0
  East, // 1
  South, // 2
  West, // 3
}

let myDirection: Direction = Direction.North;
console.log(myDirection); // Outputs: 0
```

The killer feature of enums is that in your code you can have nicely named identifiers like `Direction.North`, and under the hood you can have simple unique values, like `0`. Typescript automatically increments the underlying values for us as we define new enums.

You can also explicitly set the values, and TypeScript will ensure they're unique:

```typescript
enum StatusCode {
  OK = 200,
  Created = 201,
  BadRequest = 400,
  Unauthorized = 401,
  NotFound = 404,
}
```

## Bidirectional Mapping

Numeric enums are bidirectional, which just means you can easily convert from the underlying value to the name and vice versa:

```typescript
const directionValue: number = Direction.South;
// 2
const directionName: string = Direction[directionValue];
// "South"
```
# String Enums

Numeric enums can be nice when:

- You actually want numbers
- You really want to eke out every last bit of performance (numbers use less memory than strings)

But often, string enums are easier to work with if you _just_ want labels.

```typescript
enum LogLevel {
  ERROR = "ERROR",
  WARN = "WARN",
  INFO = "INFO",
  DEBUG = "DEBUG",
}

function structuredLog(message: string, level: LogLevel) {
  console.log(`[${level}] ${message}`);
}

structuredLog("User not found", LogLevel.ERROR);
// Outputs: [ERROR] User not found
```

When enums only exist within your code, numeric enums are totally fine. They start to get _really_ hairy when you need to serialize them to JSON or store them in a database. There's nothing worse than debugging API responses and seeing this:

```json
{
  "id": "94e83b65-ae9c-47f4-b788-d3f4fd085067",
  "name": "Lane",
  "user_type": 7 // what the h*ck is 7?!?!?
}
```
# Enum Compilation

Unlike most TypeScript features, enums generate additional JavaScript code at runtime. Let's see what happens when we compile this enum (we'll talk about how to compile manually later):

```typescript
enum Class {
  Rogue,
  Mage,
  Warrior,
  Priest,
}
```

We get a JavaScript object that looks like this:

```javascript
var Class;
(function (Class) {
  Class[(Class["Rogue"] = 0)] = "Rogue";
  Class[(Class["Mage"] = 1)] = "Mage";
  Class[(Class["Warrior"] = 2)] = "Warrior";
  Class[(Class["Priest"] = 3)] = "Priest";
})(Class || (Class = {}));
```

This generated code creates the bidirectional mapping that we talked about before:

- From name to value: `Class["Rogue"] = 0`
    
- From value to name: `Class[0] = "Rogue"`
    

## String Enum Compilation

Strings compile in a _similar_ way:

```typescript
enum Class {
  Rogue = "Rogue",
  Mage = "Mage",
  Warrior = "Warrior",
  Priest = "Priest",
}
```

Compiles to:

```javascript
var Class;
(function (Class) {
  Class["Rogue"] = "Rogue";
  Class["Mage"] = "Mage";
  Class["Warrior"] = "Warrior";
  Class["Priest"] = "Priest";
})(Class || (Class = {}));
```

String enums do _not_ support reverse mapping - the compiled JavaScript only maps from name to string value, not the other way around.
# Const Enums

There's a special variant of enums, [`const enums`](https://www.typescriptlang.org/docs/handbook/enums.html#const-enums), which are completely removed during compilation and replaced with their literal values. Unlike regular enums, they don't ship extra mapping code.

```typescript
const enum Direction {
  North = "NORTH",
  East = "EAST",
  South = "SOUTH",
  West = "WEST",
}

const whereWinterComesFrom = Direction.North;
```

Const enums are more performant, but do come with some limitations:

1. **No computed values**: They can reference other enum members, but can't use arbitrary expressions.
    

```typescript
const enum FavoriteActor {
  BradPitt = "Brad Pitt",
  AngelinaJolie = "Angelina Jolie",
  // this is okay, it references enum members
  BestCouple = FavoriteActor.BradPitt + " and " + FavoriteActor.AngelinaJolie,
}

const enum FavoriteActor {
  BradPitt = "Brad Pitt",
  AngelinaJolie = "Angelina Jolie",
  // this is not okay
  // const enum member initializers must be constant expressions
  BestCouple = getBestCouple(),
}
```

2. **Mapping issues**: Const enums don't have runtime representation, so getting the name from the number isn't possible.
    

```typescript
const enum Direction {
  North, // 0
  East, // 1
  South, // 2
  West, // 3
}

const directionValue = Direction.West;

// This errors:
// A const enum member can only be accessed using a string literal.(2476)
const directionName = Direction[directionValue];

// and if you do use a string literal, it just returns the value again
const directionValueAgain = Direction["West"];
// 3
```

I'd only use `const enums` when I'm really concerned about performance and bundle size.
# Enums vs. Union Types

If you've been paying attention, you might be wondering "Why would I ever do this":

```typescript
enum CardSuit {
  Hearts = "Hearts",
  Diamonds = "Diamonds",
  Clubs = "Clubs",
  Spades = "Spades",
}
```

When you could do this:

```typescript
type CardSuit = "Hearts" | "Diamonds" | "Clubs" | "Spades";
```

## Pros of Unions

- Unions are what you use for complex types, so it feels consistent to use them for primitives as well
- Unions don't add any additional runtime code
- It's less verbose to write a union
## Pros of Enums

- Enums are slightly easier to refactor because if you change the value of a label (e.g. "Hearts" to "hearts"), you don't have to change the string literal in every place you use it.
- If you're using numerical enums, then the reverse mapping can be useful _I guess_.
- `CardSuit.Hearts` provides more context than just `"Hearts"`. That said, any good editor is going to say `type CardSuit` on hover, so it's not a _huge_ win.
    

> Personally, I use unions over enums pretty much every time. In fact, Anders Hejlsberg (the creator of TypeScript) [has said](https://www.youtube.com/watch?v=vBJF0cJ_3G0&t=1012s) that they might not even add enums to TypeScript if they were starting over.

