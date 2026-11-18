# Strings and `strings.Builder`

`strings.Builder` efficiently constructs strings by appending multiple pieces of text together.

## Why it exists

Strings in Go are immutable. Concatenating strings repeatedly creates a new string and copies the previous content:

```go
name := "John"
greeting := "Hello, " + name

result := ""

for i := 0; i < 1000; i++ {
    result += fmt.Sprintf("%d, ", i)
}
```

Repeated concatenation can require many memory allocations and can become inefficient as the string grows.

## Using `strings.Builder`

Instead of repeatedly modifying the previous string, append to an internal byte buffer:

```go
package main

import (
    "fmt"
    "strings"
)

func main() {
    var builder strings.Builder

    for i := 0; i < 5; i++ {
        fmt.Fprintf(&builder, "%d, ", i)
    }

    result := builder.String()

    fmt.Println(result)
}
```

Output:

```text
0, 1, 2, 3, 4,
```

## Important methods

### `WriteString`

Appends a string:

```go
var builder strings.Builder

builder.WriteString("Hello")
builder.WriteString(" ")
builder.WriteString("World")

result := builder.String()
```

Result:

```text
Hello World
```

### `WriteByte`

Appends one byte:

```go
var builder strings.Builder

builder.WriteByte('A')
builder.WriteByte('B')

fmt.Println(builder.String())
```

Output:

```text
AB
```

### `String`

Returns the accumulated text:

```go
result := builder.String()
```

## Builder versus formatting functions

- `strings.Builder` incrementally collects text.
- `fmt.Sprintf` formats values and returns a formatted string.
- `fmt.Printf` formats values and writes output to standard output.
- `fmt.Fprintf` formats values and writes output to a writer, including a `strings.Builder`.

Use `strings.Builder` when many pieces need to be assembled incrementally, especially inside loops.
