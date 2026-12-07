As it turns out, there are two ways to define object types: the `type` keyword (as we've seen with type aliases) and `interface`s:

```ts
type Superhero = {
  name: string;
  powers: string[];
  isAvenger: boolean;
};

interface Superhero {
  name: string;
  powers: string[];
  isAvenger: boolean;
}
```

In 9/10 scenarios, they work the same way, but there are a few key differences that we'll cover in this chapter. For now, just know that I recommend using `type` in [most cases](https://www.typescriptlang.org/docs/handbook/2/objects.html#interface-extension-vs-intersection), but there are a few scenarios where `interface` is the better choice, which we'll talk about later.
# Extending Interfaces

This is the exception to my previous rule of thumb that "you should prefer `type` over `interface`". Interfaces are a bit better when it comes to extending other interfaces (inheriting properties).

With types, you use the `&` (intersection) operator to extend types:

```typescript
type Character = {
  name: string;
  level: number;
};

type Wizard = Character & {
  spellbook: string[];
  mana: number;
};
```

With interfaces, you use the `extends` keyword:

```typescript
interface Character {
  name: string;
  level: number;
}

interface Wizard extends Character {
  spellbook: string[];
  mana: number;
}
```
In both cases, a `Wizard` now has all four properties: `name`, `level`, `spellbook`, and `mana`.
# Extending Multiple Interfaces

You can extend multiple interfaces at once:

```typescript
type Character = {
  name: string;
  level: number;
};

interface Magical {
  mana: number;
  castSpell(spell: string): void;
}

interface Physical {
  strength: number;
  attack(): void;
}

interface BattleMage extends Character, Magical, Physical {
  combineAttacks(): void;
}
```

`BattleMage` now has all 7 properties and methods:

- `name`
- `level`
- `mana`
- `castSpell`
- `strength`
- `attack`
- `combineAttacks`

# Overriding Interface Properties

You can override properties from the base interface, but the new type must be compatible with the original:

```typescript
interface Character {
  rank: string | number;
  name: string;
  level: number;
}

interface Wizard extends Character {
  // Wizards only have a number rank
  // This is allowed because
  // `number` is assignable to `string | number`
  rank: number;
  mana: number;
}
```

But you can't change to an incompatible type:

```typescript
interface Character {
  rank: string;
  name: string;
  level: number;
}

interface Wizard extends Character {
  // This breaks because `number` is
  // not assignable to `string`
  rank: number;
  mana: number;
}
```
# Declaration Merging

Okay, so here's the quirk that makes me recommend `type` over `interface` in _most_ cases. Declaration merging is, in my experience, mostly a footgun. Sure, it's useful in certain niche cases (like modifying the global `Window` type in front-end code), but most of the time it leads to confusing bugs.

When you declare the same interface (use the same name) multiple times, all the declarations are _merged_. This:

```typescript
interface Spaceship {
  name: string;
}

interface Spaceship {
  engines: number;
}

interface Spaceship {
  lightSpeed: boolean;
}
```

Is the same as this:

```typescript
interface Spaceship {
  name: string;
  engines: number;
  lightSpeed: boolean;
}
```

If you use the `type` keyword instead, you'll get an error that you can't redeclare the type (which is probably what you want):

```typescript
type Spaceship = {
  name: string;
};

// Duplicate identifier 'Spaceship'
type Spaceship = {
  engines: number;
};
```