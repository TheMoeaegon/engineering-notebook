# Object Literal Types

[Object literal types](https://www.typescriptlang.org/docs/handbook/2/objects.html) allow you to describe the shape of an object:

```typescript
function logSaiyan(saiyan: { name: string; power: number }) {
  console.log(`${saiyan.name} has power level: ${saiyan.power}!`);
  // ...
}
```

Or, more likely, you'll define the object type first:

```typescript
type Saiyan = {
  name: string;
  power: number;
};

function logSaiyan(saiyan: Saiyan) {
  console.log(`${saiyan.name} has power level: ${saiyan.power}!`);
  // ...
}
```

It's **so** nice to get a little red squiggly line in your editor when you misspell a property name in TypeScript! JavaScript won't fail until you run it...
## Extra Properties

_Most of the time_, when you pass an object to a function in TypeScript, it's:

- Okay to have _more_ properties than those defined in the function's parameter type
- Not okay to have _missing_ properties
    
However, when you pass an object _literal_ directly to a function, TypeScript performs what's called "excess property checking". Which means it _also_ will not allow extra properties.

For example, say we have this type:

```typescript
type Spaceship = {
  name: string;
  speed: number;
};
```

and we make an object with one extra property:

```ts
const falcon = {
  name: "Millennium Falcon",
  speed: 75,
  weapons: 4,
};
```

We can pass this object to a function that expects a `Spaceship`:

```typescript
function pilot(ship: Spaceship) {
  console.log(`Piloting ${ship.name} at ${ship.speed} light-years per hour`);
}

// this is fine
pilot(falcon);
```

But interestingly, if we pass in the same object _literal_ (no variable assignment), TypeScript will throw an error:

```typescript
// Error: Object literal may only specify known properties, and 'weapons' does not exist in type 'Spaceship'.
pilot({ name: "Millennium Falcon", speed: 75, weapons: 4 });
```
## Optional Object Properties

The following is used [_way_ more often](https://www.youtube.com/shorts/ksBNx1vBm_0) than most of us would like, but it is incredibly useful. Optional properties can be added to an object type with the [`?`](https://www.typescriptlang.org/docs/handbook/2/objects.html#optional-properties) operator:

```typescript
type Superhero = {
  name: string;
  strength: number;
  cape?: boolean; // cape is optional
};
```

That means that the type of `.cape` is actually `boolean | undefined`, just like optional function parameters.

Do _not_ go overboard with optional props... require all the fields that _should_ be there! It will make your life easier with far fewer runtime checks that look like this:

```ts
function fight(superhero: Superhero) {
  if (!superhero.cape) {
    // contact edna mode
  }
  // do the happy path thing
}
```
## Empty Object Type

Say I innocently create a new empty object:

```typescript
let newUser = {};
```

Then go to add properties to it later:

```typescript
// Property 'name' does not exist on type '{}'
newUser.name = "Lane";
```

**TypeScript doesn't like that**!

It makes sense, we never told TypeScript which properties to allow... but here's what's really crazy: _this_ is actually allowed:

```typescript
let newUser = {};
newUser = "Lane";
```

_Yup_. You can reassign the variable, which initially held an empty object to a _string_. In fact, you can reassign it to anything except `null` or `undefined`. So, to get back to our first example, what you probably _want_ to do is just predefine the allowed field(s):

```typescript
type User = {
  name: string;
};

let newUser: User = {
  name: "Lane",
};
```
## Discriminated Unions

A union of two primitive types, like `string | number`, is really simple: it's a string or a number. The same is true of object types, but it can be tricky to know which type you're dealing with. That's where "discriminant properties" (or "tags") come in handy. It's just a property that tells you which type you're dealing with, and makes it easy to use conditional logic to handle each type. What is special about it is it can only be one value.

Unions of objects with a discriminant property are called ["discriminated unions"](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes-func.html#discriminated-unions) or "tagged unions".

```typescript
type MultipleChoiceLesson = {
  kind: "multiple-choice"; // Discriminant property
  question: string;
  studentAnswer: string;
  correctAnswer: string;
};

type CodingLesson = {
  kind: "coding"; // Discriminant property
  studentCode: string;
  solutionCode: string;
};

type Lesson = MultipleChoiceLesson | CodingLesson;

function isCorrect(lesson: Lesson): boolean {
  switch (lesson.kind) {
    case "multiple-choice":
      return lesson.studentAnswer === lesson.correctAnswer;
    case "coding":
      return lesson.studentCode === lesson.solutionCode;
  }
}
```

Discriminated unions are **really** useful when you need to account for another new shape because TypeScript can ensure you handle all the possible cases. If we make these changes:

```typescript
type TrueFalseLesson = {
  kind: "true-false"; // Discriminant property
  question: string;
  studentAnswer: boolean;
  correctAnswer: boolean;
};

type Lesson = MultipleChoiceLesson | CodingLesson | TrueFalseLesson;
```

TypeScript will throw an error: `Function lacks ending return statement and return type does not include 'undefined'`. Which reminds us to add a third case:

```ts
function isCorrect(lesson: Lesson): boolean {
  switch (lesson.kind) {
    case "multiple-choice":
      return lesson.studentAnswer === lesson.correctAnswer;
    case "coding":
      return lesson.studentCode === lesson.solutionCode;
    case "true-false":
      return lesson.studentAnswer === lesson.correctAnswer;
  }
}
```

> Do you have to use `kind` as the "tag"? Not _technically_. Should you use "kind"? Yes, follow the convention.
## Sets

TypeScript has a built-in type for [sets](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set), which are collections of unique values. You can ensure that all the values in the set are of the same type by specifying a type parameter: `<T>`.

```typescript
// A Set that contains only strings
const justiceLeague = new Set<string>();

justiceLeague.add("Green Arrow");
justiceLeague.add("Flash");

// Error: Argument of type 'number' is not assignable to parameter of type 'string'
justiceLeague.add(2);
```

An array can be converted into a set, which automatically removes duplicate values:

```typescript
// A Set automatically removes duplicate values from an array
const names = ["plasticman", "firestorm", "plasticman"];
const justiceLeague = new Set<string>(names);

console.log(justiceLeague);
// Set(2) { 'plasticman', 'firestorm' }
```

Sets also have a few other interesting methods and properties:

- [`delete()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/delete)
- [`has()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/has)
- [`forEach()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/forEach)
- [`size`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/size)

```typescript
const justiceLeague = new Set<string>(["Atom", "Black Canary", "Blue Beetle"]);

console.log(justiceLeague.size); // 3

justiceLeague.delete("Blue Beetle");
console.log(justiceLeague.has("Blue Beetle")); // false

justiceLeague.forEach((member) => console.log(member));
// Atom
// Black Canary
```
## Maps

TypeScript (obviously) also has a [built-in](https://en.wikipedia.org/wiki/Function_\(computer_programming\)#Built-in_function) for [maps](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), which are collections of key-value pairs. You can specify the types of the keys and values using type parameters `<K, V>`.

```typescript
// A Map with string keys and number values
const podracerSpeeds = new Map<string, number>();

podracerSpeeds.set("Anakin Skywalker", 947);
podracerSpeeds.set("Sebulba", 941);

podracerSpeeds.set("R2-D2", true);
// Error: Argument of type 'boolean' is not assignable to parameter of type 'number'

podracerSpeeds.set(420, 69);
// Error: Argument of type 'number' is not assignable to parameter of type 'string'
```

A map is a "set-like" object, and as such uses the [`size`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/size) property instead of `length`.

```typescript
console.log(podracerSpeeds.size);
// 2
```

How to easily iterate over a map:

```typescript
for (const [racer, speed] of podracerSpeeds) {
  console.log(`${racer} raced at ${speed} speed`);
}
// Anakin Skywalker raced at 947 speed
// Sebulba raced at 941 speed
```

Here's the most important methods of a map, [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/get), [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/delete), and [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/has).

```typescript
console.log(podracerSpeeds.get("Sebulba"));
// 941

console.log(podracerSpeeds.has("Sebulba"));
// true

podracerSpeeds.delete("Sebulba");
console.log(podracerSpeeds.get("Sebulba"));
// undefined
```
## Dynamic Keys

Sometimes, you won't know all of an object's property names in advance. For example, say you're building a customer management system where employees can add custom key/value pairs to customer records:

```
- favoriteColor: "blue"
- favoriteFood: "pizza"
- favoriteAnimal: "cat"
- etc
```

You can't know what the user will add ahead of time, but you still want to model the data in your program.

You can define [dynamic keys using an index signature](https://www.typescriptlang.org/docs/handbook/2/objects.html#index-signatures):

```typescript
type UserMetrics = {
  [key: string]: number;
};
```

This type says "this object can have any number of properties if the keys are strings and the values are numbers."

```ts
const metrics: UserMetrics = {
  wordsPerMinute: 50,
  errors: 2,
  timeOnPage: 120,
};

metrics["refreshRate"] = 60; // OK
metrics["theme"] = "dark"; // Error: Type 'string' is not assignable to type 'number'
```
## Dynamic Default Properties

So there's this (seemingly) weird but useful thing that you'll see in the wild:

```typescript
type FormData = {
  [field: string]: string;
  email: string;
  password: string;
};
```

If what you're concerned about is which types are _allowed_ in the object, you might wonder why `email` and `password` are even there. After all, you can specify _any_ string key/value pairs in this type, right?

**You use this syntax to _require_ certain properties**, in this case, `email` and `password`. The type above says:

> The object must have an `email` and `password` property, and it can have any number of additional string properties.

Here's another example:

```typescript
type FormData = {
  [field: string]: string | number | boolean;
  email: string;
  password: string;
  age: number;
};
```

This type says:

> The object must have an `email` (string), `password` (string), and `age` (number) property, but it can have any number of additional string, number, or boolean properties.

 I'd strongly advise against overusing this pattern. Only use dynamic keys when you truly need _unknown_ keys. If you have optional keys, just use the `?` operator.
## PropertyKey

With dynamic property keys we've only used the `string` type so far, and most of the time, that's all you need. However, JavaScript also supports number and symbols as property keys. TypeScript actually has a **built-in type called [`PropertyKey`](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#handbook-content)** that represents all possible property key types:

```typescript
// this is a built-in type
type PropertyKey = string | number | symbol;
```

A [`symbol`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) is a unique and immutable data type that may be used as an object property name. It's kinda like a `string`, but it's guaranteed to be unique.

So, instead of:

```ts
type InfrastructureTags = {
  [key: string]: any;
};
```

We can allow number and symbol keys (the JS default) like this:

```ts
type InfrastructureTags = {
  [key: PropertyKey]: any;
};

const janesServer: InfrastructureTags = {
  name: "Jane's Server",
  1: 420,
  [Symbol("role")]: "Admin",
};
```

To read or write a symbol-keyed property, use the symbol itself with bracket notation. Dot notation won't work.

```ts
const ROLE = Symbol("role");
const user = { [ROLE]: "Admin" };
user[ROLE]; // "Admin"
// user.ROLE; // undefined
```
## Readonly Modifier

The [`readonly` modifier](https://www.typescriptlang.org/docs/handbook/2/objects.html#readonly-properties) is _very_ similar to the `const` keyword in JavaScript. It's an added feature of TypeScript that lets us mark _object properties_ as read-only, meaning they can't be changed after initialization.

Normal object properties are fully mutable, but if we use `readonly`, we can make a property immutable:

```typescript
type Point = {
  readonly x: number;
  y: number;
};
```

Now we can create a new point like this:

```typescript
const point: Point = {
  x: 10,
  y: 20,
};
```

And we can update the `y` property just fine:

```typescript
point.y = 30; // OK
```

But if we try to update the `x` property, TypeScript will throw an error:

```typescript
// Error: Cannot assign to 'x' because it is a read-only property
point.x = 15;
```

`readonly` is pretty awesome. Just keep in mind that you probably want `readonly` properties _less often_ than you want `const` variables, because re-creating entire objects and copying all the fields can become painful and verbose if you do it too often.
## "As Const" and Object.freeze

The [`as const` assertion](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-inference) creates a readonly type using literal values:

```typescript
const colorsConst = ["red", "green", "blue"] as const;

// Error: Property 'push' does not exist on type 'readonly ["red", "green", "blue"]'
colorsConst.push("yellow");
```

It works great with objects too, and unlike most utility types and `Object.freeze()`, it automatically makes all nested structures `readonly` as well:

```typescript
const configConst = {
  apiUrl: "https://api.cobrakai.com",
  admins: {
    johnny: "lawrence",
    daniel: "larusso",
  },
  features: ["no mercy", "not crying", "winning too much"],
} as const;

// Error: Cannot assign to 'apiUrl' because it is a read-only property
configConst.apiUrl = "https://api.karate.com";

// Error: Cannot assign to 'johnny' because it is a read-only property
configConst.admins.johnny = "larusso";

// Error: Property 'push' does not exist on type 'readonly ["no mercy", "not crying", "winning too much"]'
configConst.features.push("sweep the leg");
```

### `Object.freeze()`

The [`Object.freeze()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) method is a built-in JavaScript function that prevents modifications to the top level of an object at _runtime_. It makes the object immutable, but it does not affect TypeScript's type system.

```typescript
const frozenConfig = Object.freeze({
  apiUrl: "https://api.cobrakai.com",
  admins: {
    johnny: "lawrence",
    daniel: "larusso",
  },
  features: ["no mercy", "not crying", "winning too much"],
});

// Error: Cannot assign to 'apiUrl' because it is a read-only property
frozenConfig.apiUrl = "https://api.karate.com";

// This is fine because nested properties are not frozen automatically
frozenConfig.admins.johnny = "kreese";

// This is also fine because the array is not frozen
frozenConfig.features.push("sweep the leg");
```

TypeScript is smart enough to recognize that `Object.freeze` is being called, so it gives us a nice compile-time error when we try to modify the top-level properties. And because `Object.freeze()` is a runtime operation, it will still fail at runtime if a mutation actually happens. It's worth mentioning that in [non-strict mode JS](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), mutations of a frozen object are silently ignored, but in strict mode, they throw a `TypeError`.
## Satisfies

The [`satisfies` operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator) validates that a **value matches a specific type** without changing its inferred type. It solves a common pain point in TypeScript's type system. we want TypeScript to verify that an object conforms to a particular type, but we don't want to lose the object's more specific inferred type. Before `satisfies`, you often had to choose between:

1. Letting TypeScript infer types (good for flexibility, but might miss errors)
2. Using explicit type annotations (good for catching errors, but loses narrowed type information)

Here's an example:

```typescript
// Using type inference (flexible but might miss errors)
const colors = {
  red: "#ff0000",
  green: "#00ff00",
  blue: 255, // same as hex "#0000ff"

  // "classic Lane-style typo" - Allan
  yelow: "#ffff00",
};
```

To get around this, we can create an explicit type, and use that to catch typos:

```ts
type ColorMap = {
  red: string | number;
  green: string | number;
  blue: string | number;
  yellow: string | number;
};

const colorsTyped: ColorMap = {
  red: "#ff0000",
  green: "#00ff00",
  blue: 255,
  // Error: "yelow" is not in type ColorMap
  yelow: "#ffff00",
};
```

The trouble is that because our `ColorMap` type uses `string | number` for the values, we lose the more specific type information:

```ts
// redHex is now 'string | number'
// where it used to be 'string'
type redHex = typeof colorsTyped.red;
```

This means that despite the value `colorsTyped.red` being a string, its `string | number` type will cause errors if you try to call string methods on it:

```ts
// Error: Property 'toUpperCase' does not exist on type 'string | number'
const redUpper = colorsTyped.red.toUpperCase();
```

The `satisfies` operator gives us the best of both worlds:

```typescript
type ColorMap = {
  red: string | number;
  green: string | number;
  blue: string | number;
  yellow: string | number;
};

const colorsSatisfies = {
  red: "#ff0000",
  green: "#00ff00",
  blue: 255,
  yellow: "#ffff00",
  // Error: "yelow" is not in type ColorMap
  // yelow: "#ffff00"
} satisfies ColorMap;

// We keep the narrowed types!
type RedHexSatisfies = typeof colorsSatisfies.red;
const redUpper = colorsSatisfies.red.toUpperCase(); // "#FF0000"
```
Now TypeScript does two things:
1. Checks whether the object satisfies the `ColorMap` type.
2. Preserves the inferred type of the expression instead of replacing it with `ColorMap`.

## Function Overloads

JavaScript is very lenient when it comes to function signatures, and TypeScript gives us a way to take advantage of that flexibility while still maintaining type safety: [function overloads](https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads).

First, we define a function that can be called in multiple ways:

```typescript
function formatEmployeeMessage(
  employee: Employee,
  isNew?: boolean,
  onBoardedDate?: Date,
): string {
  if (!isNew) {
    return `Employee: ${employee.name}, Dept: ${employee.dept}`;
  }
  return `Employee: ${employee.name}, New: Yes, Onboarded: ${onBoardedDate}`;
}

type Employee = {
  name: string;
  dept: string;
};
```

Used as-is, this function can be called in 3 different ways:

- `formatEmployeeMessage(employee)`
- `formatEmployeeMessage(employee, boolean)`
- `formatEmployeeMessage(employee, boolean, Date)`

But we can constrain the function to only allow certain combinations of parameters by using function overloads.

```typescript
// note: function overloads need to be declared above the implementation
function formatEmployeeMessage(employee: Employee): string;
function formatEmployeeMessage(
  employee: Employee,
  isNew: true,
  onBoardedDate: Date,
): string;
```

Now, it's impossible to call `formatEmployeeMessage(employee, boolean)` without _also_ passing in a date. Basically we're saying, "If the employee is new, you must _also_ pass in a date". This works:

```ts
const employee: Employee = { name: "Joe Exotic", dept: "Zoo" };
const msg = formatEmployeeMessage(employee);
console.log(msg);
// Employee: Joe Exotic, Dept: Zoo
```

We can also do this:

```ts
const employee: Employee = { name: "Carole Baskin", dept: "Big Cat Rescue" };
const msg = formatEmployeeMessage(employee, true, new Date());
console.log(msg);
// Employee: Carole Baskin, New: Yes, Onboarded: 2023-10-01T00:00:00.000Z
```

But this will throw an error:

```ts
const employee: Employee = { name: "Dillon Passage", dept: "Zoo" };
// Error: No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments.
const msg = formatEmployeeMessage(employee, true);
```
### More on TypeScript Function Overloads

#### 1. What are Function Overloads?

JavaScript functions are flexible. A function can accept different numbers and types of arguments depending on how it is called.

However, this flexibility can create problems when certain combinations of arguments are logically required.

TypeScript provides **function overloads** to define exactly which combinations of arguments a function allows.

The key idea:

> Function overloads allow us to define multiple ways of calling a function while keeping a single implementation.

#### 2. The Problem: Optional Parameters Are Too Flexible

Consider this example:

```
type Employee = {
    name: string;
    dept: string;
};

function formatEmployeeMessage(
    employee: Employee,
    isNew?: boolean,
    onBoardedDate?: Date,
): string {
    if (!isNew) {
        return `Employee: ${employee.name}, Dept: ${employee.dept}`;
    }

    return `Employee: ${employee.name}, New: Yes, Onboarded: ${onBoardedDate}`;
}
```

Here, `isNew` and `onBoardedDate` are optional parameters.

This means TypeScript allows all these calls:

```
formatEmployeeMessage(employee);

formatEmployeeMessage(employee, true);

formatEmployeeMessage(employee, false);

formatEmployeeMessage(employee, true, new Date());
```

The problem is:

```
formatEmployeeMessage(employee, true);
```

We are saying that the employee is new, but we haven't provided the onboarding date.

Our function expects an onboarding date when `isNew` is true, but TypeScript doesn't enforce that relationship.

We need a way to express rules about which arguments must be provided together.

This is where function overloads become useful.

#### 3. Defining Function Overloads

We can define multiple function signatures before writing the actual implementation.

```
function formatEmployeeMessage(employee: Employee): string;

function formatEmployeeMessage(
    employee: Employee,
    isNew: true,
    onBoardedDate: Date,
): string;
```

These are called **overload signatures**.

They describe the permitted ways someone can call the function.

We are defining two possible calling patterns:

**Overload 1: Existing employee**

```
formatEmployeeMessage(employee);
```

Only the employee argument is required.

**Overload 2: New employee**

```
formatEmployeeMessage(employee, true, new Date());
```

If the caller specifies that the employee is new, an onboarding date is also required.

Now this is invalid:

```
formatEmployeeMessage(employee, true);
```

Because it doesn't match either overload signature.

The caller must provide arguments matching at least one declared overload.

#### 4. Why Use `isNew: true` Instead of `isNew: boolean`?

This is an important concept involving **literal types**.

Consider the difference:

```
isNew: boolean
```

and:

```
isNew: true
```

`boolean` represents two possible values:

```
type Boolean = true | false;
```

But `true` is a literal type representing exactly one value.

For example:

```
function example(value: boolean): void {}

example(true);  // Valid
example(false); // Valid
```

But:

```
function example(value: true): void {}

example(true);  // Valid
example(false); // Error
```

Now apply this to our overloads:

```
function formatEmployeeMessage(employee: Employee): string;

function formatEmployeeMessage(
    employee: Employee,
    isNew: true,
    onBoardedDate: Date,
): string;
```

Why use `true`?

Because we want to express a specific relationship:

- If the caller says the employee is new (`true`), they must provide an onboarding date.
    
- If the employee is not new (`false`), they use the first overload, which only requires the employee.
    

If we used `boolean` instead:

```
function formatEmployeeMessage(
    employee: Employee,
    isNew: boolean,
    onBoardedDate: Date,
): string;
```

We would require an onboarding date for both `true` and `false`.

That isn't what we want.

**Literal types allow us to distinguish specific argument values and create more precise function signatures.**

#### 5. Overload Signatures vs Implementation Signature

This is probably the most important part of understanding function overloads.

A function with overloads has two distinct parts:

1. Overload signatures.
2. Implementation signature.

Let's look at the complete example:

```
type Employee = {
    name: string;
    dept: string;
};

// Overload signature 1
function formatEmployeeMessage(employee: Employee): string;

// Overload signature 2
function formatEmployeeMessage(
    employee: Employee,
    isNew: true,
    onBoardedDate: Date,
): string;

// Actual implementation
function formatEmployeeMessage(
    employee: Employee,
    isNew?: boolean,
    onBoardedDate?: Date,
): string {
    if (!isNew) {
        return `Employee: ${employee.name}, Dept: ${employee.dept}`;
    }

    return `Employee: ${employee.name}, New: Yes, Onboarded: ${onBoardedDate}`;
}
```

##### A. Overload Signatures

```
function formatEmployeeMessage(employee: Employee): string;

function formatEmployeeMessage(
    employee: Employee,
    isNew: true,
    onBoardedDate: Date,
): string;
```

These define the public calling interface of the function.

They determine what arguments callers are allowed to provide.

##### B. Implementation Signature

```
function formatEmployeeMessage(
    employee: Employee,
    isNew?: boolean,
    onBoardedDate?: Date,
): string {
    // Implementation
}
```

This is the actual function body that executes at runtime.

It handles the different calling patterns defined by the overload signatures.

Notice that the implementation uses optional parameters.

Why?

Because the function supports two scenarios:

- One argument: existing employee.
    
- Three arguments: new employee.
    

The implementation must be able to handle both.

##### Important: Implementation Signature Is Not Exposed to Callers

Consider:

```
formatEmployeeMessage(employee, true);
```

This still produces an error.

Why?

Because callers must match one of the declared overload signatures.

Even though `isNew` and `onBoardedDate` are optional in the implementation, the implementation signature itself is not available as a calling option.

**Mental model:**

- Overload signatures define the entrance rules.
    
- Implementation signature defines what happens after the caller enters.
    

#### 6. Do We Always Make Implementation Parameters Optional?

No. It depends on the overload signatures.

The implementation signature simply needs to be broad enough to accommodate all the declared overload signatures.

For example:

```
function getUser(id: number): User;

function getUser(email: string, active: boolean): User;

function getUser(
    idOrEmail: number | string,
    active?: boolean
): User {
    // Implementation
}
```

Here:

- The first overload accepts one argument.
- The second overload accepts two arguments.
- The implementation uses an optional second parameter because the first overload doesn't require it.

Notice that the overload signatures themselves don't have optional parameters.

The implementation signature and overload signatures serve different purposes.

#### 7. Function Overloads With Different Return Types

Overloads aren't only useful for restricting arguments.

They can also describe different return types depending on the arguments provided.

Consider:

```
function getValue(value: string): string;

function getValue(value: number): number;

function getValue(value: string | number): string | number {
    if (typeof value === "string") {
        return value.toUpperCase();
    }

    return value * 2;
}
```

Now TypeScript understands the relationship between input and output:

```
const result1 = getValue("hello");
// Inferred type: string

const result2 = getValue(10);
// Inferred type: number
```

Without overloads, if we only wrote:

```
function getValue(value: string | number): string | number {
    // Implementation
}
```

Both calls would have the return type:

```
string | number
```

Overloads allow us to provide more precise return types based on the arguments.

#### 8. Important Rules to Remember

1. Overload signatures must be declared before the implementation.
2. The implementation signature must be compatible with all overload signatures.
3. Callers can only use the declared overload signatures.
4. The implementation signature is not directly exposed to callers.
5. We can use literal types such as `true` and `false` to distinguish specific calling patterns.
6. Implementation parameters can be optional when necessary to support different overloads.
7. Multiple overloads share one actual implementation.

#### 9. Mental Model

Think of function overloads as a way to define multiple contracts for one function.

| Concept                  | Responsibility                                                                  |
| ------------------------ | ------------------------------------------------------------------------------- |
| Overload signatures      | Define permitted ways to call a function                                        |
| Implementation signature | Defines the actual function parameters and body                                 |
| Literal types            | Distinguish specific values such as `true` from broader types such as `boolean` |
| Return type overloads    | Describe different return types depending on arguments                          |

One final thing to remember:

**JavaScript itself doesn't have TypeScript-style overload declarations.**

TypeScript uses multiple signatures for compile-time checking, but ultimately generates just one JavaScript function implementation.

This is particularly useful when designing reusable APIs and libraries: we can offer multiple ways to call a function while maintaining type safety and keeping the implementation in one place.