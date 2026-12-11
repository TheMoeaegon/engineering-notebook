# Single Source of Truth

It's incredibly common for a TypeScript codebase to amass a truly absurd number of custom type definitions - hundreds of interfaces and types, all with slightly different numbers of fields for a lot of the same "entities". You might run into crazy stuff like:

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  age: number;
}

interface UserWithoutId {
  name: string;
  email: string;
  age: number;
}
```

_This is bad_. We generally try to avoid redefining the same types over and over, and instead try to follow a ["single source of truth"](https://en.wikipedia.org/wiki/Single_source_of_truth) approach. For example, here we could refactor a bit:

```typescript
interface UserWithoutId {
  name: string;
  email: string;
  age: number;
}

interface User extends UserWithoutId {
  id: string;
}
```

There are other techniques to do this even more cleanly that we'll cover later in this chapter.

In other words, we try to **define our types once**, and build type systems that rely on inference and type transformations to _derive_ the types we need automatically. That way, when we make changes, we only have to do it in one place. In our second example, updating `UserWithoutId` will now automatically update `User` as well: a big win.
# Partial Utility Type

There are several built-in [utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html) that _transform_ existing types into new ones. One of the most useful is [`Partial<T>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#partialtype), which makes all properties of a type optional. For example:

```typescript
type User = {
  id: string;
  name: string;
  email: string;
};

// Without Partial
function updateUser(
  userId: string,
  userInfo: {
    id?: string;
    name?: string;
    email?: string;
  },
) {
  // ...
}

// With Partial
function updateUser(userId: string, userInfo: Partial<User>) {
  // ...
}
```

Instead of copy/pasting the type definition, the `Partial<T>` utility type allows us to generate a new type based on an existing one. That also means if the original is ever updated, the new type created with `Partial<T>` type will automatically have those changes!

## Nested Objects

`Partial<T>` only makes the top-level properties optional. For example:

```ts
type User = {
  id: string;
  name: string;
  preferences: {
    theme: string;
    notifications: boolean;
  };
};
```

If we use `Partial<User>`, the resulting type would look like this:

```ts
// same as 'type LooseyGooseyUser = Partial<User>'
type LooseyGooseyUser = {
  id?: string;
  name?: string;
  preferences?: {
    theme: string;
    notifications: boolean;
  };
};
```

The `theme` and `notifications` properties are still required (assuming `preferences` is provided).
# Required Utility Type

The [`Required<T>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#requiredtype) utility type does the opposite of `Partial<T>` - it forces all properties of a type to be required, even those that were originally optional.

## Using `Required<T>`

Here's a practical example of using `Required<T>`:

```typescript
interface BlogPost {
  title: string;
  content: string;
  tags?: string[];
  publishDate?: Date;
  author?: {
    id: string;
    name?: string;
  };
}

// All properties are now required
type MyRequiredBlogPost = Required<BlogPost>;

// MyRequiredBlogPost is equivalent to:
// {
//   title: string;
//   content: string;
//   tags: string[];
//   publishDate: Date;
//   author: {
//     id: string;
//     name?: string;
//   };
// }
```

As before, the `Required<T>` utility type is _not_ recursive, it only affects the top-level properties.

# Readonly Utility Type

The [`Readonly<T>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#readonlytype) utility creates a new type where all the top-level properties are [`readonly`](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes-func.html#readonly-and-const), preventing them from being reassigned after initialization.

```typescript
interface UserProfile {
  id: string;
  name: string;
  preferences: {
    readonly theme: "light" | "dark";
    notifications: boolean;
  };
}

type ConstantUserProfile = Readonly<UserProfile>;

// this is the same as
// type ConstantUserProfile = {
//   readonly id: string;
//   readonly name: string;
//   readonly preferences: {
//     readonly theme: "light" | "dark";
//     notifications: boolean;
//   };
// }
```
# Record Utility Type

`Partial<T>`, `Required<T>`, and `Readonly<T>` are useful for changing the _kinds_ of properties in a type, but there are also utility types that change the shape of a type. The [`Record<K, T>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type) utility type creates a type with a set of properties `K` of type `T`.

```typescript
// Using string as the key type
type StringKeyDictionary = Record<string, number>;

const karateScores: StringKeyDictionary = {
  "Ralph Macchio": 60,
  "William Zabka": 100,
  "Jackie Chan": 82,
};

// We can add any string key
karateScores["Pat Morita"] = 85;

// But values must be numbers
// Error: Type 'string' is not assignable to type 'number'
karateScores["Eve"] = "A+";
```

You might be wondering, "wait, there's _another_ way to define a key/value pair in TypeScript?"... yeah. I know we're up to like 5 different ways at this point. However, one of the more practical use cases for `Record` is to ensure that all specified keys in a _union_ are present in the object:

```typescript
// Using a union of literal types as keys
type PlayerRole = "tank" | "healer" | "dps";
type RoleCapacity = Record<PlayerRole, number>;

const partyRequirements: RoleCapacity = {
  tank: 1,
  healer: 2,
  dps: 3,
};

// TypeScript error if any role is missing
const invalidRequirements: RoleCapacity = {
  tank: 1,
  dps: 3,
};
// Error: Property 'healer' is missing in type '{ tank: number; dps: number; }'

// We can't add additional keys not in the union
// Error: Property 'support' does not exist on type 'RoleCapacity'
partyRequirements["support"] = 1;
```

It's fantastic for exhaustive lookup tables and configuration objects:

```typescript
type HttpStatusCode = 200 | 201 | 400 | 401 | 403 | 404 | 500;

const statusMessages: Record<HttpStatusCode, string> = {
  200: "OK",
  201: "Created",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  500: "Internal Server Error",
};

function getStatusMessage(code: HttpStatusCode): string {
  return statusMessages[code];
}

console.log(getStatusMessage(404));
// "Not Found"
```
# Pick Utility Type

The [`Pick<T, K>` utility type](https://www.typescriptlang.org/docs/handbook/utility-types.html#picktype-keys) creates a new type by selecting a _subset_ of properties from an existing type. For example:

```typescript
interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  inStock: boolean;
  images: string[];
  reviews: { user: string; rating: number; text: string }[];
}

type ProductSummary = Pick<Product, "id" | "name" | "price">;

const productList: ProductSummary[] = [
  { id: "p1", name: "Keyboard", price: 79.99 },
  { id: "p2", name: "Mouse", price: 59.99 },
];

const invalidProduct: ProductSummary = {
  id: "p3",
  name: "Headphones",
  price: 99.99,
  // TSC error:
  // Object literal may only specify known properties, and 'description' does not exist in type 'ProductSummary'.
  description: "Noise cancelling headphones",
};
```

`Pick` is _very_ useful for creating quick types for functions that don't need _everything_ from the original type.
# Omit Utility Type

The [`Omit<T, K>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#omittype-keys) utility type is the opposite of `Pick<T, K>`. It creates a new type by _excluding_ a set of properties from an existing type. I find this one to be very useful when removing sensitive or unnecessary properties from a type. For example, maybe you need to remove a password field from a user object before responding to an API request.

```typescript
interface DatabaseUser {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

// Create a safe user representation without sensitive data
type PublicUser = Omit<DatabaseUser, "passwordHash" | "updatedAt">;

function getUserProfile(userId: string): PublicUser {
  // Fetch user from database...
  const dbUser: DatabaseUser = {
    id: userId,
    username: "johndoe",
    email: "john@example.com",
    passwordHash: "$2a$12$...",
    createdAt: new Date("2023-01-15"),
    updatedAt: new Date(),
  };

  // Convert to PublicUser (explicit conversion for clarity)
  const publicUser: PublicUser = {
    id: dbUser.id,
    username: dbUser.username,
    email: dbUser.email,
    createdAt: dbUser.createdAt,

    // TSC error:
    // Object literal may only specify known properties, and 'passwordHash' does not exist in type 'PublicUser'.
    passwordHash: dbUser.passwordHash,
  };

  return publicUser;
}
```