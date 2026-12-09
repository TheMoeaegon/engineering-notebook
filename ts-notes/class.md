# Classes

Classes in TypeScript work mostly the same way that they do in JavaScript, but with the added benefit of static typing. One of the biggest differences is that you'll see type annotations on all the class properties at the top level of the class declaration.

```typescript
class Hero {
  name: string;
  health: number;

  constructor(name: string, health: number) {
    this.name = name;
    this.health = health;
  }

  attack(damage: number): void {
    console.log(`${this.name} attacks for ${damage} damage!`);
  }

  getHealth() {
    return this.health;
  }
}

// Create an instance
const geralt = new Hero("Geralt", 100);
geralt.attack(25);
// "Geralt attacks for 25 damage!"
console.log(geralt.getHealth());
// 100
```
# Private Class Members

JavaScript added support for private class members in ES2022 with the `#` syntax. TypeScript respects that syntax, and will give you compilation errors if you try to access private members outside of the class.

```typescript
class SecretAgent {
  // a private field
  #id: string;

  constructor(id: string) {
    this.#id = id;
  }

  // a public method
  getCodeName(): string {
    const idToCodeNameMap: { [key: string]: string } = {
      "007": "James Bond",
      "006": "Alec Trevelyan",
      // Add more mappings as needed
    };
    return idToCodeNameMap[this.#id] || "Unknown Agent";
  }
}

const bond = new SecretAgent("007");
console.log(bond.getCodeName()); // "James Bond"

// Property '#id' is not accessible outside class 'SecretAgent' because it has a private identifier.
console.log(bond.#id);
```

In plain JavaScript, we'd only get the error at _runtime_, but with the same syntax in TypeScript, we get the error at _compile time_. Much better!
# Protected Data Members

The [`protected` keyword](https://www.typescriptlang.org/docs/handbook/2/classes.html#protected) is unique to TypeScript in that it's _not_ part of the EcmaScript standard. It allows you to define members that are accessible within the class _and its subclasses_, but not from outside the class. It's like "private but also accessible to subclasses".

```typescript
class Character {
  protected health: number;

  constructor(health: number) {
    this.health = health;
  }

  protected takeDamage(amount: number): void {
    this.health -= amount;
    if (this.health < 0) {
      this.health = 0;
    }
  }
}

class Fighter extends Character {
  constructor(health: number) {
    super(health);
  }

  public fight(damage: number): void {
    // Can access protected members from the parent class
    this.takeDamage(damage);
    console.log(`Fighter took ${damage} damage. Health: ${this.health}`);
  }
}

const fighter = new Fighter(100);
fighter.fight(30);

// Error: Property 'health' is protected and only accessible within class 'Character' and its subclasses
console.log(fighter.health);

// Error: Property 'takeDamage' is protected and only accessible within class 'Character' and its subclasses
fighter.takeDamage(10);
```

The `protected` keyword does _not_ have a native JavaScript alternative. I personally don't use it very often. I tend to use `#` private fields whenever possible, or just leave them public if subclasses need access.
# Abstract Classes and Methods

An [`abstract`](https://www.typescriptlang.org/docs/handbook/2/classes.html#abstract-classes-and-members) class is a class that _cannot be instantiated directly_. It's a template for inheritance, forcing subclasses to implement specific methods or properties. Say we have this `Shape` class

```typescript
abstract class Shape {
  size: "small" | "medium" | "large";
  constructor(size: "small" | "medium" | "large") {
    this.size = size;
  }

  abstract calculateArea(): number;

  displayArea(): void {
    console.log(`The area of this shape is ${this.calculateArea()}`);
  }
}
```

We can't do this:

```typescript
// Error: Cannot create an instance of an abstract class
const shape = new Shape("small");
```

Within an abstract class, `abstract` methods (like `calculateArea` above) _do not_ have an implementation because the implementation _must_ be provided by the subclass. However, it can still have regular methods (like `displayArea` above) which are then shared by all subclasses.

So, we can create a `Circle` class that extends `Shape` and implements the `calculateArea` method:

```typescript
class Circle extends Shape {
  radius: number;
  constructor(size: "small" | "medium" | "large") {
    super(size);
    if (this.size === "small") {
      this.radius = 5;
    } else if (this.size === "medium") {
      this.radius = 10;
    } else {
      this.radius = 15;
    }
  }
  calculateArea(): number {
    return Math.PI * this.radius * this.radius;
  }
}
```

And of course, the `Circle` class _can_ be instantiated:

```typescript
const circle = new Circle("medium");
circle.displayArea();
// The area of this shape is 314.1592653589793
```

Like `protected`, the `abstract` keyword does _not_ exist in native JavaScript. It's a TypeScript-only feature that helps enforce rules on subclasses at compile time. The `abstract` keyword and abstract-only methods are removed from the compiled code.
# Classes Implement Interfaces

Classes can implement interfaces using the [`implements` clause](https://www.typescriptlang.org/docs/handbook/2/classes.html#implements-clauses). This enforces that the class adheres to the structure defined by the interface. Say we have two interfaces:

```typescript
interface Vehicle {
  make: string;
  model: string;
}

interface Drivable {
  drive(distance: number): void;
}
```

And we have a class that we want to implement (have the properties and methods of) both interfaces:

```typescript
class ElectricCar {
  make: string;
  model: string;
}
```

We can add a clause to the class definition to implement both interfaces. However, because at the moment, the class doesn't have a `drive` method, TypeScript will throw an error:

```typescript
// Error: Class 'ElectricCar' incorrectly implements interface 'Drivable'.
class ElectricCar implements Vehicle, Drivable {
  make: string;
  model: string;
}
```

So, now we're reminded to add the `drive` method, and we do so:

```ts
class ElectricCar implements Vehicle, Drivable {
  make: string;
  model: string;

  // not required by the interfaces, but it's
  // okay to add extra properties
  private isRunning: boolean = false;

  constructor(make: string, model: string) {
    this.make = make;
    this.model = model;
    this.isRunning = false;
  }

  drive(distance: number): void {
    this.isRunning = true;
    console.log(`Driving ${distance} miles`);
  }
}
```

We can now _use_ an instance of `ElectricCar` as a `Vehicle` or `Drivable`:

```typescript
const myCar = new ElectricCar("Tesla", "Model S");

function testDrive(vehicle: Vehicle) {
  console.log(`Testing ${vehicle.make} ${vehicle.model}`);
}

testDrive(myCar); // "Testing Tesla Model S"

function takeForARide(drivable: Drivable) {
  drivable.drive(10);
}

takeForARide(myCar); // "Driving 10 miles"
```
# Classes vs. Interfaces and Types

You might be wondering when you should use a full-blown class to create reusable object types over interfaces and type aliases. There are 3 ways to model the same thing!

```ts
class Hero {
  name: string;
  health: number;
}

interface Hero {
  name: string;
  health: number;
}

type Hero = {
  name: string;
  health: number;
};
```

If you're an object-oriented programmer, you might be more comfortable with classes and the extra features they provide. Classes can basically do everything that interfaces can do, and more. Some of the most notable things you _can't_ do with interfaces and type aliases are:

- Have private, protected, static, and abstract members
- Have dedicated constructors
- Have method implementations predefined on all instances

And on the other hand:

- Type aliases and interfaces have no runtime overhead
- Type aliases and interfaces have fewer features, and as a result, are simpler to work with when you don't need the extra features
- Type aliases and interfaces are more flexible, especially when working with plain objects because they're not tied to the class implementation (signature only)
- Interfaces can be extended and merged in ways that types and classes can't

> Lane Suggestion: Personally, I'm a simple man. I tend to use type aliases when I can, and only reach for the additional features of classes when I feel I need them, which is rare in web development, at least in my opinion.
# The "this" Type

Luckily TypeScript is smart enough to handle the funky `this` keyword for us, because as JavaScript developers, we know that the only question more difficult than "what is the meaning of life?" is "what is the value of `this`?".

```typescript
class Counter {
  private count: number = 0;

  increment(): void {
    // 'this' is implicitly typed as Counter
    this.count++;
  }

  getCount(): number {
    // 'this' is implicitly typed as Counter
    return this.count;
  }
}
```

## Explicit `this` Parameters

TypeScript is pretty smart (especially newer versions) and usually infers the type of `this` correctly. However, if you want to explicitly control the type of `this`, you can use the [special `this` parameter](https://www.typescriptlang.org/docs/handbook/2/functions.html#declaring-this-in-a-function):

```typescript
class Counter {
  private count: number = 0;

  increment(this: Counter, n: number): void {
    // 'this' is explicitly typed as Counter
    // the `this` parameter is not available at runtime
    // it is only used for type checking
    this.count += n;
  }

  getCount(this: Counter): number {
    // 'this' is explicitly typed as Counter
    return this.count;
  }
}

const counter = new Counter();
counter.increment(5);
console.log(counter.getCount());
// 5
```
# Parameter Properties

TypeScript has a neat shorthand feature called [parameter properties](https://www.typescriptlang.org/docs/handbook/2/classes.html#parameter-properties) that allows you to declare and initialize class properties directly in the constructor parameters. This eliminates the need to separately declare properties and then assign them in the constructor body.

## Without Parameter Properties

Normally, you'd write a class like this:

```typescript
class Hero {
  name: string;
  health: number;
  private level: number;

  constructor(name: string, health: number, level: number) {
    this.name = name;
    this.health = health;
    this.level = level;
  }
}
```

## With Parameter Properties

With parameter properties, you can achieve the same result with much less code:

```typescript
class Hero {
  constructor(
    public name: string,
    public health: number,
    private level: number,
  ) {}
}
```

In the example above, the constructor body `{}` is intentionally empty because parameter properties handle declaration and initialization. Other class methods should be defined in the class body, outside the constructor.

By adding an access modifier (`public`, `private`, `protected`, or `readonly`) to a constructor parameter, TypeScript automatically:

1. Declares a property with the same name and type
2. Assigns the parameter value to that property
    
## Limitation

Parameter properties work with TypeScript's `private` keyword, but **not** with JavaScript's `#` private field syntax. If you need truly private fields using the `#` syntax, you must declare them separately:

```typescript
class Hero {
  #secretPower: string;

  constructor(
    public name: string,
    secretPower: string,
  ) {
    this.#secretPower = secretPower;
  }
}
```