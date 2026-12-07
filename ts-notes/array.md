# Arrays
The most common way to declare an [array](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#arrays) is using the bracket notation, `string[]`, `number[]`, etc.:

```typescript
function trainJedi(jediKnights: string[]) {
  for (let knight of jediKnights) {
    console.log(`Training ${knight}...`);
  }
}

trainJedi(["Dooku", "Qui-Gon", "Xanatos"]);
// Training Dooku...
// Training Qui-Gon...
// Training Xanatos...
```
## Type Parameters

TypeScript offers an alternative way to declare arrays using type parameter syntax: `Array<T>`, which, for now, just know that it's basically the same as the "normal" `T[]` syntax. You'll see both versions in the wild.

These function declarations are the _same_:

```typescript
// Using bracket notation
function assignLightsaberColors(name: string, colors: string[]): void {
  // ...
}
// Using generic type parameter syntax
function assignLightsaberColors(name: string, colors: Array<string>): void {
  // ...
}
```

You can also use _either_ syntax when declaring variables:

```typescript
const colors: string[] = [
  "blue",
  "green",
  "purple",
  "red",
  "orange",
  "white",
  "darksaber",
];
const midichlorianCounts: Array<number> = [
  1000, 5000, 12000, 20000, 27000, 40000,
];
```

## Heterogeneous Arrays

If you can do it in JavaScript, you can model it in TypeScript. It might not always be _pretty_... but in this case it is!

In languages like Go, you can't have an array that contains different types - at least not without using something a bit more complex like a struct or an interface. But in TypeScript, we can just [union](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types) the types!

```typescript
// TypeScript infers the type as (string | number)[]
let lightsaberStyles = [1, 2, "double", "shoto"];

function describe(style: string | number): void {
  console.log(`Wield ${style} lightsaber`);
}

lightsaberStyles.forEach(describe);
// Wield 1 lightsaber
// Wield 2 lightsaber
// Wield double lightsaber
// Wield shoto lightsaber
```

Just use a pipe `|` to create union types. Easy!
## Rest Parameters

[Rest parameters](https://www.typescriptlang.org/docs/handbook/2/functions.html#rest-parameters) allow an indefinite number of final arguments, and brings them into the function body as an array. They're denoted by three dots (`...`) before the parameter name.

```typescript
function gatherParty(partyName: string, ...adventurers: string[]): string {
  return `${partyName} consists of: ${adventurers.join(", ")}`;
}

const msg = gatherParty("The Fellowship", "Frodo", "Sam", "Gandalf");
console.log(msg);
// "The Fellowship consists of: Frodo, Sam, Gandalf"
```
# Evolving Any

When you create a new empty array, TypeScript infers it as `any[]`.

```typescript
let inventory = [];
// inventory: any[]
```

If you then push a type into it, TypeScript will infer the array as that type.

```typescript
inventory.push(42);
// inventory: number[]
```

Where it gets weird is that you're actually still allowed to push other types into the array, it just keeps updating the underlying type:

```ts
inventory.push("robe");
// inventory: (number | string)[]
```

This is so fascinating because if we had explicitly typed the array as `number[]`, we would have gotten an error when trying to push a string into it.

```typescript
let inventory: number[] = [];
inventory.push("robe");
// Error: Argument of type 'string' is not assignable to parameter of type 'number'
```

The "evolving any" is a special type inference feature. It's not very useful if you're trying to _restrict_ what can be pushed into an array within the initial scope, but it _is_ useful outside of that scope. Let me show you what I mean. Let's say I make a function like this:

```typescript
function getConfig() {
  let config = [];
  // config: any[]
  config.push("api-key");
  // config: string[]
  config.push(8080);
  // config: (string | number)[]
  return config;
}
```

Within `getConfig`, the array feels like `any`... I can just keep adding stuff. However, when I _use_ `getConfig`:

```typescript
let config = getConfig();
// config: (string | number)[]

config.push(false);
// Error: Argument of type 'boolean' is not assignable to parameter of type 'string | number'
```

_Now_ I get an error! The evolving any _stops_ evolving when it's passed around.
