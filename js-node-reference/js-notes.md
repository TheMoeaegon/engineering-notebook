# JavaScript Notes

> **Source / Reference:** [Boot.dev — Learn JavaScript](https://www.boot.dev/courses/learn-javascript)
> These are my personal notes from the Boot.dev JavaScript course. All credit for the course material goes to Boot.dev.

Three core concepts of JavaScript:

- Types
- Scope
- Object-oriented programming

## Variables and Types

### Undefined vs. Undeclared

The primitive `undefined` value represents the absence of a value... but it's not the same thing as an "undeclared" variable!

```js
let favoriteSandersonCharacter; // undefined
console.log(typeof favoriteSandersonCharacter); // "undefined"
```

However, if we never create the name, it's "undeclared", and undeclared variables actually throw an error (so don't do this):

```js
console.log(favoriteRothfussCharacter);
// ReferenceError: favoriteRothfussCharacter is not defined
```

The worst part is that the undeclared variable error actually says "not defined".

> [!NOTE]
> As an aside, you can use `const` to declare a variable that is assigned to `undefined`, but you wouldn't be able to set its value later, so why would you want to?

```js
const favoriteSandersonCharacter; // SyntaxError: missing = in const declaration
const favoriteSandersonCharacter = undefined; // undefined
```

### Null vs. Undefined

One of JavaScript's most cursed features is that it has two values for "nothing":

- `undefined`: It doesn't exist at all. In grug-speak, `undefined` is "very nothing".
- `null`: It (kind of) exists, but it's empty. In grug-speak, `null` is "kinda nothing".

There are [some practical differences between the two](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null#difference_between_null_and_undefined), the primary one being that `undefined` is the _default_ value of a variable when it hasn't been given a value yet.

```js
let myName;
console.log(myName); // undefined
```

To get a `null` value, you have to explicitly assign it:

```js
let myName = null;
console.log(myName); // null
```

In most cases, `null` and `undefined` work the same way, but you'll want to be consistent in how you use them, and know that there are subtle behavioral differences.

> [!TIP]
> I use `undefined` almost everywhere I would use `None` in Python or `nil` in Go. JavaScript is fairly unique in having two options. I only use `null` in cases where the behavioral difference matters, or I'm relying on external code that forces me to use `null`.

### Dynamic and Weak

Like Python, Ruby, and PHP, JavaScript is a dynamically-typed (not statically-typed) language. Its variable types are only known at _runtime_ (yes, yes, we'll talk about TypeScript in another course). **Some of us _like_ being able to see the types of our variables in our editors, okay**?

Now, _unlike Python_, it's also [weakly-typed](https://en.wikipedia.org/wiki/Strong_and_weak_typing), meaning it will automatically convert types when you do things like add a number to a string. This can lead to some unexpected behavior if you're not careful...

```js
let answerToLife = 42;
let answerToTheUniverse = "42";

// obviously JavaScript thinks that adding strings
// and numbers is totally sane and normal behavior
const answerToEverything = answerToLife + answerToTheUniverse;

console.log(answerToEverything);
// "4242"
```

## Functions

### Immediate Invocation

You can immediately invoke a function after defining it using the not-at-all-hard-to-pronounce acronym ["IIFE" (Immediately Invoked Function Expression)](https://developer.mozilla.org/en-US/docs/Glossary/IIFE).

```js
(function () {
  console.log("JavaScript: at least it's not Java");
})();
// JavaScript: at least it's not Java
```

They can also return values and take arguments:

```js
const result = (function (a, b) {
  return a + b;
})(1, 2);

console.log(result);
// 3
```

The function is defined and then immediately called. It looks nasty, but it's occasionally useful for a couple of reasons:

- **Scope**: It has its own scope.
- **Expression**: Can be convenient for computing a value as a single expression (like above).
- **Async**: Can be used to quickly run code in an `async` function.

## Objects

JavaScript [objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) are an almost weirdly versatile collection type. Object literals (POJOs, or "plain old JavaScript objects") are often used to store data in key-value pairs.

```js
const apple = {
  name: "Apple",
  radius: 2,
  color: "red",
};
```

You can access properties stored on an object using the `.` operator:

```js
console.log(apple.name); // prints "Apple"
console.log(apple.radius); // prints "2"
console.log(apple.color); // prints "red"
```

JavaScript objects are interesting because you'll use them the way you'd probably use a map or a dictionary in other languages (simple key-value pairs), but they can also be used for more complex things like classes and prototypes... which we'll get into later.

### Optional Chaining

Nested data can _quickly_ become hard to work with. In most production systems you'll deal with 3-4 levels of object nesting on a regular basis.

When using the normal `.` operator, if the object on the left side of the `.` is `null` or `undefined`, you'll get a `TypeError` at runtime! Thankfully, JavaScript has recently added a new operator to make dealing with this headache easier, the [optional chaining operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining): `?.`

> [!NOTE]
> The **optional chaining (`?.`)** operator accesses an object's property or calls a function. If the object accessed or function called using this operator is [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined) or [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null), the expression short circuits and evaluates to [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined) instead of throwing an error.

```js
const tournament = {
  prize: {
    units: "dollars",
    value: 100,
  },
};

const h = tournament.referee.height;
// TypeError: Cannot read properties of undefined (reading 'height')
// tournament.referee resolves to undefined, so reading height from it
// results in a TypeError.
```

So, if you're _not sure_ whether the `referee` property exists (maybe it was sent to us over the network), we can use the optional chaining operator to avoid the error:

```js
const tournament = {
  prize: {
    units: "dollars",
    value: 100,
  },
};

const h = tournament.referee?.height;
// h is simply undefined, no error is thrown
```

**Example 2**

```js
const adventurer = {
  name: "Alice",
  cat: {
    name: "Dinah",
  },
};

const dogName = adventurer.dog?.name;
console.log(dogName);
// Expected output: undefined

console.log(adventurer.someNonExistentMethod?.());
// Expected output: undefined
```

### When to Chain

You should only use `?.` chains when you _expect_ an object may not exist. For example, if according to our business logic, a `user` _must_ have an `address` object, but the `address` object may not have a `street` property, we wouldn't use the optional chaining operator because we expect `user.address` to never be `undefined`.

```js
const street = user.address.street;
```

But if not all users have an address, we might use the optional chaining operator:

```js
const street = user.address?.street;
```

Or, if we aren't even sure if the `user` object exists:

```js
const street = user?.address?.street;
```

We don't want to overuse it because if we _expect_ that all users have objects, and we come across one that doesn't, we probably _want_ an error thrown so we can see it and go fix the problem. _Good errors make debugging easier._

### Object Methods

JavaScript objects can have `methods`, just like classes in Python or structs in Go. Objects are interesting in JavaScript because they play the role of dictionaries _and_ classes in other languages (yes, JS also has classes, but we'll get to them later).

Methods are functions that are defined on an object. They can access and change the properties of the object in question. In the context of an object method, the [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) keyword refers to the object itself, like `self` in Python (we'll talk about the admittedly hairy `this` keyword in more detail later).

```js
const person = {
  firstName: "Lane",
  lastName: "Wagner",
  getFullName() {
    return this.firstName + " " + this.lastName;
  },
};

console.log(person.getFullName());
// Lane Wagner
```

> [!NOTE]
> Methods can change the properties of their objects as well:
>
> ```js
> const tree = {
>   height: 256,
>   color: "green",
>   cut() {
>     this.height /= 2;
>   },
> };
>
> tree.cut();
> console.log(tree.height);
> // prints 128
>
> tree.cut();
> console.log(tree.height);
> // prints 64
> ```

### This

**Video: This and Arrow Functions**

![[this-and-arrow-functions-js.mp4]]

[Download video (MP4)](../media/this-and-arrow-functions-js.mp4)

The `this` keyword refers to the context where a piece of code is executed... let's cover some of those cases:

#### Global Context

`this` refers to the [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window) object in browsers or `module.exports` in Node.js (not `global`, as you might expect).

```js
// in a browser
console.log(this);
// Window { ... }
```

```js
// in Node.js
console.log(this);
// {}
```

#### Strict Mode

In [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode) (which we'll cover later, don't worry about it too much for now) `this` is `undefined` in the global scope in both the browser and Node.js.

```js
"use strict";
console.log(typeof this);
// "undefined"
```

#### Method Context

Inside a standard [method](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions) or a [constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new), `this` refers to the object the method is called on.

```js
const myObject = {
  message: "Hello, World!",
  myMethod() {
    console.log(this);
    console.log(this.message);
  },
};
myObject.myMethod();
// { message: 'Hello, World!', myMethod: [Function: myMethod] }
// Hello, World!
```

### Fat Arrows and This

One reason to choose an arrow function over a regular `function` or method is to preserve the `this` context. It's particularly useful when working with objects. To be fair, in a simple object like this, the non-arrow method makes perfect sense:

```js
const author = {
  firstName: "Lane",
  lastName: "Wagner",
  getName() {
    return `${this.firstName} ${this.lastName}`;
  },
};
console.log(author.getName());
// Prints: Lane Wagner
```

With a fat-arrow function, the `this` keyword **refers to the same context as its parent**. In essence, **fat arrow functions "preserve" the `this` context**. That's why `this` isn't `author` in this example. At the top level of a module, `this` is `undefined`, so the call throws:

```js
const author = {
  firstName: "Lane",
  lastName: "Wagner",
  getName: () => {
    return `${this.firstName} ${this.lastName}`;
  },
};
console.log(author.getName());
// TypeError: Cannot read properties of undefined (reading 'firstName')
```

Developers working in some front-end (yuck) JavaScript frameworks (like React or Vue) _tend to use fat arrow functions often_. The `this` context can contain a _ton_ of component-wide state, and it needs to be preserved throughout nested function calls, so fat arrows make the code easier to read and write.

### Spread Syntax

JavaScript has a really nifty [spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_object_literals) (`...`) for moving groups of object properties around. It's a great way to copy objects and merge object properties. The spread syntax [shallow-copies](https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy) the properties of the objects you're spreading. If properties have the same name, the last (right-most) object's property will overwrite the previous ones.

### Destructuring

It's admittedly annoying to have to get the return values from an object by using the `.` operator. The [destructuring assignment](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment#object_destructuring) lets us unpack object properties into variables with the same names.

So, instead of this:

```js
const apple = {
  radius: 2,
  color: "red",
};

const radius = apple.radius;
const color = apple.color;
```

We can do this:

```js
const apple = {
  radius: 2,
  color: "red",
};

const { radius, color } = apple;
```

Destructuring also works in function parameters, which means that if you write a function that takes an object as an argument, you can unpack the object's properties in function definition.

So, instead of this:

```js
function eatApple(apple) {
  console.log(`ate a ${apple.color} apple with a radius of ${apple.radius}`);
}
```

We can do this:

```js
function eatApple({ radius, color }) {
  console.log(`ate a ${color} apple with a radius of ${radius}`);
}
```

### Not Bound

Methods in JavaScript are _not_ bound to their object by default (as they are in languages like Python and Go). So if you use a method as a "callback" function, you may run into issues with the `this` keyword:

```js
const user = {
  name: "Lane",
  sayHi() {
    console.log(`Hi, my name is ${this.name}`);
  },
};

user.sayHi();
// Hi, my name is Lane

const sayHi = user.sayHi;
sayHi();
// TypeError: Cannot read properties of undefined (reading 'name')
```

This happens a lot when passing a method as a [callback function](https://developer.mozilla.org/en-US/docs/Glossary/Callback_function) to another function:

```js
const user = {
  firstName: "Lane",
  lastName: "Wagner",
  getFullName() {
    return `${this.firstName} ${this.lastName}`;
  },
};

function getGreeting(introduction, nameCallback) {
  return `${introduction}, ${nameCallback()}`;
}

console.log(user.getFullName());
// Lane Wagner
console.log(getGreeting("Hello", user.getFullName));
// TypeError: Cannot read properties of undefined (reading 'firstName')
```

If you want to use a method as a callback function, you'll need to [`bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) it to the object using the `bind` method:

```js
const boundGetFullName = user.getFullName.bind(user);
console.log(getGreeting("Hello", boundGetFullName));
```

## **Classes**

[Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) in JavaScript are a _template_ for creating objects. As we learned, unlike many other languages, it's easy to create JavaScript objects _without_ classes, but that doesn't mean classes aren't useful.
```js
class User {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
}

const user = new User("Lane", 100);
```

- The [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class) declaration creates a new class
- The [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) method is a special method that's called when a new instance of the class (object) is created
- The [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) keyword calls the constructor method and creates a new instance of the class
### Private Properties

By default, all properties of a class are public, meaning they can be accessed and modified from outside the class. Here's an example:

```javascript
class Movie {
  constructor(title, rating) {
    this.title = title;
    this.rating = rating;
  }
}

const matrixMovie = new Movie("The Matrix", 9.5);
console.log(matrixMovie.title);
// The Matrix
matrixMovie.title = "The Matrix Reloaded";
console.log(matrixMovie.title);
// The Matrix Reloaded
```

Maybe we don't want our `title` to be able to be changed _anywhere in our code_. We can make it [private](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties) by prefixing it with a hash `#` and declaring it at the top of the class:

```javascript
class Movie {
  #title;
  constructor(title, rating) {
    this.#title = title;
    this.rating = rating;
  }
}

const matrixMovie = new Movie("The Matrix", 9.5);
console.log(matrixMovie.#title);
// Uncaught SyntaxError: Private field '#title' must be declared in an enclosing class
```

Private properties can still be used from within the class:

```javascript
class Movie {
  #title;
  constructor(title, rating) {
    this.#title = title;
    this.rating = rating;
  }

  getTitleAllCaps() {
    const allCaps = this.#title.toUpperCase();
    return allCaps;
  }
}

const matrixMovie = new Movie("The Matrix", 9.5);
console.log(matrixMovie.getTitleAllCaps());
// THE MATRIX
```

Encapsulation in JavaScript is typically enforced at two levels:
- **The class level**: Public/private methods using `#` for private fields
- **The module level**: Exporting only what you want to be public (we'll talk about modules later)
### Static Methods

A [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) method or property is bound to the class itself, not the instance of the class (an object). In this example, we create two instances of the `User` class:

```javascript
class User {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
}

const lane = new User("Lane", 30);
const allan = new User("Allan", 30);
console.log(lane.name); // Lane
console.log(allan.name); // Allan
```

In JavaScript, a class is just an object template, so when we create a static method or property the object instances can't access it. So, `static` members are often used for utility functions for the class itself.

```javascript
class User {
  static numUsers = 0;

  constructor(name, age) {
    this.name = name;
    this.age = age;
    User.numUsers++;
  }

  static getNumUsers() {
    return User.numUsers;
  }
}

const lane = new User("Lane", 30);
console.log(User.getNumUsers()); // 1
const allan = new User("Allan", 30);
console.log(User.getNumUsers()); // 2

// This doesn't work because its not a method on the object
console.log(lane.getNumUsers());
// TypeError: lane.getNumUsers is not a function
//    at main.js:20:18
```
### Getters and Setters

In JavaScript classes, getters and setters let us define special methods for getting and setting the values of properties. They look like regular methods but are accessed like properties. Here's an example using the `get` keyword:

```javascript
class User {
  constructor(name, age) {
    this._name = name;
    this.age = age;
  }

  get name() {
    return this._name.toUpperCase();
  }
}

const lane = new User("Lane", 30);
console.log(lane.name); // LANE
```

Notice that we've renamed `this.name` to `this._name` in our constructor to avoid a name collision with the getter itself.

A setter lets us control what happens when a property is _changed_. For example, we could validate a user's `age` to make sure it's not negative:

```javascript
class User {
  constructor(name, age) {
    this.name = name;
    this._age = age;
  }

  get age() {
    return this._age;
  }

  set age(value) {
    if (value < 0) {
      throw new Error("Age can't be negative.");
    }
    this._age = value;
  }
}

const lane = new User("Lane", 29);
console.log(lane.age); // 29
lane.age = -5; // Error: Age can't be negative.
```

> [!TIP]
> Lane Wagner - "I hate this. When I get or set a value in property field, I expect that I'm dealing with a raw value, not calling a custom function! There are certain patterns that make heavy use of this feature (e.g. reactive state in certain front-end frameworks), but my advice is to **only use it when you truly need it"**.
### Inheritance

A class can inherit methods and properties from a parent class using the [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends) keyword:

```javascript
class Titan {
  constructor(name) {
    this.name = name;
  }
}

class BeastTitan extends Titan {
  speak(msg) {
    console.log(`${this.name} says, "${msg}"`);
  }
}

const beast = new BeastTitan("Beast Titan");
beast.speak("*ROAR*");
// Beast Titan says, "*ROAR*"
```

And if we want to override a method from the parent class, we can do that too:

```javascript
class Titan {
  constructor(name) {
    this.name = name;
  }

  speak() {
    // this gets overridden in the BeastTitan class
    console.log("*titan noises*");
  }
}

class BeastTitan extends Titan {
  speak() {
    console.log(`${this.name} says, "I'm the Beast Titan"`);
  }
}

const pureTitan = new Titan("Smiling Titan");
pureTitan.speak();
// *titan noises*

const beast = new BeastTitan("Beast Titan");
beast.speak();
// Beast Titan says, "I'm the Beast Titan"
```
### Super

The [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) keyword allows us to call methods on an object's parent. It's often used to call a parent's constructor method when the child object has its own.

```javascript
class Titan {
  constructor(name) {
    this.name = name;
  }

  toString() {
    return `Titan - Name: ${this.name}`;
  }
}

class BeastTitan extends Titan {
  constructor(name, power) {
    // call the parent's constructor
    super(name);
    this.power = power;
  }

  toString() {
    // call the parent's `toString` method
    return `${super.toString()}, Power: ${this.power}`;
  }
}

const beast = new BeastTitan("Beast Titan", 9000);
console.log(beast.toString());
// Titan - Name: Beast Titan, Power: 9000
```


## Errors
### When to try/catch
Errors are not something to be scared of. Every program that runs in production handles errors on a constant basis. Our job as developers is to handle the errors gracefully and in a way that aligns with our expectations. Now, I will admit, one of the big criticisms I have of JavaScript is how hard it is to know whether I should expect a function to potentially throw an error or not.

In Go and some other languages, the function signature tells us if we should expect an error:

```js
func getMovieRecord(movieId int) (Movie, error) {
  // ...
}
```

This lets us know if we should be prepared to handle an error when we call a function. In JavaScript... we're kinda left guessing. The only way to know for sure is to read the body of the function. This might tempt you to just wrap everything in tons of try/catch blocks, but I'd advise against that.

Here are some rules of thumb for knowing when to use try/catch:
- **Do you control the input?**
    - If the variable in question is coming from a user, an API, or some other external source, you should probably wrap its initial handling in a `try/catch` block.
        
- **Is the error recoverable?**
    - If the error is something you can recover from, like a network request failing, you should probably wrap it in a `try/catch` block. If not, let the program crash.
        
- **Are you trying to compensate for bad code?**
    - If you wrote some bad code that results in more errors than there need to be, don't wrap it in a `try/catch` block. Fix the code.
- **Is it really an abort-worthy error?**
	- In a lot of (especially front-end) JavaScript code, there are so many unknowns that it doesn't make sense to lose control of a program just because a variable is `undefined`. That's why the [optional chaining operator (`?.`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining) and [nullish coalescing operator (`??`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing) were introduced... use them as needed.

## Sets
JavaScript added support for [sets](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) back in 2015. A set is just a collection of unique values.

Sets are fantastic for de-duplication and checking if a value exists in a collection.

```javascript
const set = new Set([1, 2, 3, 4, 5, 5, 5, 5]);
console.log(set);
// Set { 1, 2, 3, 4, 5 }
```

Notice that all duplicate instances of `5` were collapsed into one in the set. You can also [`add`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/add) and [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/delete) values dynamically

```javascript
const set = new Set();
set.add("bertholdt");
set.add("reiner");
set.add("annie");
set.add("bertholdt");
console.log(set);
// Set { 'bertholdt', 'reiner', 'annie' }

set.delete("annie");
console.log(set);
// Set { 'bertholdt', 'reiner' }
```

###### Example

```js
// It takes an array of strings emails and returns a new array containing only unique messages.
function deduplicateEmails(emails) {
  return [...new Set(emails)]
}

```

> [!NOTE]
> We can use spread operator on set.
## **Prototypes**

### **Prototypal Inheritance**
Javascript inheritance is object-first, not class first.

## Promises
### Synchronous vs. Asynchronous
Most code is synchronous code, which means it runs in sequence. Each line of code executes in order, one after the next.
Asynchronous or async code runs concurrently. While the main thread continues running subsequent code, async tasks are handled outside the main execution flow and run as system resources allow. A good example is with the built-in setTimeout() function.
setTimeout accepts a function and a number of milliseconds as inputs. It sets aside the function to be run after the number of milliseconds has passed, at which point it gets queued for execution when the main thread is available:
### Why Async
We try to mostly write synchronous code whenever possible because it's easier to keep track of, and therefore leads to fewer bugs. But sometimes we need our code to be asynchronous. For example, whenever you update your user settings on a website, your browser needs to communicate those new settings to the server. The time it takes your HTTP request to physically travel across all the wiring of the internet can be anywhere from 10-1000 milliseconds (give or take).

It would be excruciating if your webpage froze while waiting for every network request to finish. By making network requests asynchronously, the webpage can continue to execute other code while waiting for the HTTP response to come back.
### Promise
A Promise in JavaScript is very similar to a promise to your friend. It's just a commitment for the future. For example, I promise to explain promises to you. This promise to you has 2 potential outcomes:
- It's fulfilled, meaning I eventually explained
- It's rejected, meaning I failed to explain

The [`Promise Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) represents the eventual **fulfillment or rejection** of a promise. In the meantime, while we're waiting for the promise to be fulfilled, our code continues executing. Promises are the most popular modern way to write asynchronous code in JavaScript.
#### Creating a Promise

Here's a promise that, based on random number generation, will resolve and return the string "resolved!" or reject and return the string "rejected!" after 1 second:

```js
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    if (getRandomBool()) {
      resolve("resolved!");
    } else {
      reject("rejected!");
    }
  }, 1000);
});

function getRandomBool() {
  return Math.random() < 0.5;
}
```

In the new Promise((resolve, reject) => { ... }) constructor, resolve and reject are functions provided by JavaScript that you call to either successfully complete the promise (resolve) or signal that it failed (reject)

#### Await

The [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) keyword is used to _wait_ for a Promise to resolve. Once it has been resolved, the `await` expression returns the value of the resolved `promise`. It's basically a more modern syntax for `.then` callbacks.
##### .then Callback

```js
promise.then((message) => {
  console.log(`Resolved with ${message}`);
});
```
##### await Syntax

```js
const message = await promise;
console.log(`Resolved with ${message}`);
```

##### Handling Rejections

When using `await`, if the promise is rejected, it will _throw an error_. That means we can use standard `try`/`catch` blocks to handle rejections.

```js
try {
  const message = await promise;
  console.log(`Resolved with ${message}`);
} catch (error) {
  console.log(`Rejected with ${error}`);
}
```

#### Async Keyword

While the `await` keyword can be used in place of `.then()` to _resolve_ a promise, the [async keyword](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) can be used in place of [new Promise()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise) to _create_ a new promise.

When a function is prefixed with the `async` keyword, it will _automatically_ return a Promise that resolves to the return value. You can think of `async` as "wrapping" your function within a promise.

These are equivalent:

##### New Promise()

```ts
function getPromiseForUserData() {
  return new Promise((resolve) => {
    fetchDataFromServer().then(function (user) {
      resolve(user);
    });
  });
}

const promise = getPromiseForUserData();
```

##### Async

```ts
async function getPromiseForUserData() {
  const user = await fetchDataFromServer();
  return user;
}

const promise = getPromiseForUserData();
```

## The Event Loop

