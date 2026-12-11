
# Generics

Generics are one of TypeScript's most powerful features. They allow you to create reusable logic that works with many types rather than a single one. Think of a data structure like a Queue or a Stack. They can hold any type of data, so it would be really annoying to reimplement them for every type:

- `NumberQueue`
- `StringQueue`
- `UserQueue`
- `etc.`

Generics let us create a single `Queue<T>` type that can work with any type `T`. The best part is that when we use that queue _with_ a specific type, TypeScript won't lose that type information! **Generics are a way to reuse behavior across types without resorting to `any`**.

_You may have already noticed, but TypeScript's utility types are all generics! For example, `Partial<T>` is a generic type that takes a type `T` and returns a new type with all properties of `T` set to optional_.

The `ExampleGeneric<T>` syntax is an example of a generic type parameter. `ExampleGeneric` is the name of the generic type (e.g. `Array`, `Promise`, etc., basically anything that can operate on the various types), and `T` is the name of the type parameter. `T` is just a variable name, we could call it anything, but `T` is a common convention.

## Creating Custom Generic Functions

Say we're building some client-side code (frontend, I know, ewww) and we make _tons_ of [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) requests to a backend server. We might have a lot of code that looks like this:

```ts
async function fetchFromAPI(url: string) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    return undefined;
  }
}
```

We _could_ lazily leave this as-is, but then it will always return a `Promise<any>`, which has no useful type information. Instead, let's make it generic:

```ts
async function fetchFromAPI<T>(url: string): Promise<T | undefined> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    return undefined;
  }
}
```

Now whenever we call it, we just specify the type we expect to get back:

```ts
const comments = await fetchFromAPI<Comment[]>(
  "https://api.example.com/posts/1/comments",
);

const user = await fetchFromAPI<User>("https://api.example.com/user/1");

const posts = await fetchFromAPI<Post[]>("https://api.example.com/posts");
```

# Multiple Type Parameters

There's no need to be limited to just a single [type parameter](https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-functions) in TypeScript! They're just parameters, and you can have as many as you need (but please don't go crazy).

To _prove_ that `T` is just a random name, I'm going to use longer names in this lesson... but just be aware that short capital letters like `T`, `U`, `V`, etc. are the most common convention for generic type parameters.

Let's create a function that "transforms" its inputs. It takes as input:

- An array of items of type `InputType`
- A function that takes an item of type `InputType` and returns an item of type `OutputType`

And it returns a new array of items of type `OutputType`.

```ts
function transform<InputType, OutputType>(
  inputs: InputType[],
  update: (item: InputType) => OutputType,
): OutputType[] {
  const outputs: OutputType[] = [];
  for (const input of inputs) {
    const output = update(input);
    outputs.push(output);
  }
  return outputs;
}
```

See how long that function signature gets? That's why `T` and `U` are so popular...

If you've been paying close attention, we basically just built our own version of [`Array.prototype.map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map).

Now we can use our own custom transformers with our custom transform function!

```ts
type Human = {
  name: string;
  age: number;
};

const humans: Human[] = [
  { name: "Eren", age: 15 },
  { name: "Mikasa", age: 16 },
  { name: "Armin", age: 15 },
];

const titanTransformer = (human: Human): string => `${human.name} is a titan!`;

const titanNames = transform<Human, string>(humans, titanTransformer);
console.log(titanNames);
// [ 'Eren is a titan!', 'Mikasa is a titan!', 'Armin is a titan!' ]
```

Without changing our `transform` function, we can use it to transform entirely different types of data:

```ts
const numbers = [1, 2, 3, 4, 5];
const double = (num: number): number => num * 2;

const doubledNumbers = transform<number, number>(numbers, double);
console.log(doubledNumbers);
// [2, 4, 6, 8, 10]
```
# Generic Constraints

Sometimes you need your generic function to know _something_ about the types it operates on. The examples we've used so far don't know _anything_ about the types they're using:

```ts
async function fetchFromApi<T>(url: string): Promise<T | undefined>;
```

In `fetchFromApi`, `T` could be _anything_.

Constraints are just interfaces that allow us to write generics that only operate within the constraints of a given interface type. In the example above, the `any` constraint is the same as the empty interface because it means the type in question can be _anything_.

We can use the `extends` keyword to constrain the type parameter to have certain properties, for example:

```typescript
interface HasCost {
  cost: number;
}

function applyDiscount<T extends HasCost>(vals: T[], discount: number): T[] {
  const arr: T[] = [];
  for (const val of vals) {
    val.cost *= discount;
    arr.push(val);
  }
  return arr;
}
```

The `applyDiscount` function works in a type-safe way _on any type that has a `.cost` property_, and again, because we're still using generics here, type information will _not_ be lost when the function returns.

```ts
const shoes = [
  {
    size: 12.5,
    country: "US",
    cost: 120,
  },
  {
    size: 12.5,
    country: "US",
    cost: 110,
  },
];

const tvs = [
  {
    framerate: 120,
    brand: "Samsung",
    cost: 500,
  },
  {
    framerate: 240,
    brand: "Vizio",
    cost: 300,
  },
];

const people = [
  {
    name: "Lane",
  },
  {
    name: "Breanna",
  },
];

const discountedShoes = applyDiscount(shoes, 0.3);
const discountedTVS = applyDiscount(tvs, 0.5);

// Error:
// Argument of type '{ name: string; }[]' is not assignable to parameter of type 'HasCost[]
// ... also you can't buy people what is wrong with you???
const discountedPeople = applyDiscount(people, 0.2);
```
# Type Parameters for Types

Type parameters aren't just limited to functions and methods! You can use type parameters to create generic types as well! For example:

```ts
interface Store<T> {
  get(id: string): T;
  save(id: string, item: T): void;
  list(): T[];
}
// also works with type aliases using
// type Store<T> = { ... }
```

Now a `Store` can be anything that implements the methods above, but _what is stored_ doesn't matter. Next we can create a function that _uses_ the store, again, not caring about what is stored inside of it:

```ts
function addAndGetItems<T>(store: Store<T>, id: string, newItem: T): T[] {
  store.save(id, newItem);
  return store.list();
}
```

Finally, we can create a `Store` that specifically deals with `Product` types:

```ts
type Product = {
  name: string;
  price: number;
};

const productStore = {
  products: {} as Record<string, Product>,
  get(id: string): Product {
    return this.products[id];
  },
  save(id: string, item: Product): void {
    this.products[id] = item;
  },
  list(): Product[] {
    return Object.values(this.products);
  },
};
```

And we can use it like this:

```ts
const newStore = addAndGetItems(productStore, "laneslaptop", {
  name: "Laptop",
  price: 999,
});
console.log(newStore);
// [ { name: 'Laptop', price: 999 } ]
const finalStore = addAndGetItems(productStore, "allanstoaster", {
  name: "Toaster",
  price: 50,
});
console.log(finalStore);
// [ { name: 'Laptop', price: 999 }, { name: 'Toaster', price: 50 } ]
```

We could also create a store for something entirely different!

```ts
type Homunculus = {
  title: string;
  abilities: string[];
};

const homunculusStore = {
  homunculi: {} as Record<string, Homunculus>,
  get(id: string): Homunculus {
    return this.homunculi[id];
  },
  save(id: string, item: Homunculus): void {
    this.homunculi[id] = item;
  },
  list(): Homunculus[] {
    return Object.values(this.homunculi);
  },
};
```

and it will still work with `addAndGetItems`:

```ts
const newHomunculus = addAndGetItems(homunculusStore, "laneslaptop", {
  title: "Laptop",
  abilities: ["fast", "strong"],
});
console.log(newHomunculus);
// [{ "title": "Laptop", "abilities": ["fast", "strong"] }]
```
# Generic Type Inference

You may have already noticed this, but in most contexts, TypeScript can infer type parameters by the actual parameters you pass in, so you won't need to specify them. Let's take our titan transformer example again:

```typescript
function transform<InputType, OutputType>(
  inputs: InputType[],
  update: (item: InputType) => OutputType,
): OutputType[] {
  const outputs: OutputType[] = [];
  for (const input of inputs) {
    const output = update(input);
    outputs.push(output);
  }
  return outputs;
}

type Human = {
  name: string;
  age: number;
};

const humans: Human[] = [
  { name: "Eren", age: 15 },
  { name: "Mikasa", age: 16 },
  { name: "Armin", age: 15 },
];

const titanTransformer = (human: Human): string => `${human.name} is a titan!`;
```

Previously, we explicitly passed in `<Human, string>` as the type parameters:

```ts
const titanNames = transform<Human, string>(humans, titanTransformer);
console.log(titanNames);
```

But in this case, there's no need because TypeScript knows that our `humans` variable is an array of `Human` objects, and the `titanTransformer` function takes a `Human` and returns a `string`. So we can just call:

```ts
const titanNames = transform(humans, titanTransformer);
```