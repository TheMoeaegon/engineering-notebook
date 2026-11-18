# Testing in Go

Go's standard testing system is built into the toolchain. Test files end in
`_test.go`:

```text
cmd/
├── main.go
└── main_test.go
```

A test file can use the same package:

```go
package main

import "testing"
```

A test function must start with `Test` and accept `*testing.T`:

```go
func TestSelectChat(t *testing.T) {
    got := selectChat("Alice\n")
    want := "Alice"

    if got != want {
        t.Errorf("selectChat() = %q, want %q", got, want)
    }
}
```

The normal test pattern is:

```text
arrange input → call function → compare actual and expected results
```

### What to test

Terminal input and drawing are harder to unit test because they depend on a
real terminal. Reusable logic is easier to test. For example, input reading
can stay in `main`, while processing can be isolated:

```go
func selectChat(input string) string {
    return strings.TrimSpace(input)
}
```

Then `main` handles display:

```go
selectedChat := selectChat(chat)
fmt.Println("You selected:", selectedChat)
```

This separates logic from presentation. That separation will be important when
the TUI grows.

### Table-driven tests

When a function has several cases, Go commonly uses a table:

```go
func TestSelectChat(t *testing.T) {
    tests := []struct {
        name  string
        input string
        want  string
    }{
        {name: "removes newline", input: "Alice\n", want: "Alice"},
        {name: "removes spaces", input: "  Bob  \n", want: "Bob"},
        {name: "empty input", input: "\n", want: ""},
    }

    for _, test := range tests {
        t.Run(test.name, func(t *testing.T) {
            got := selectChat(test.input)
            if got != test.want {
                t.Errorf("selectChat(%q) = %q, want %q",
                    test.input, got, test.want)
            }
        })
    }
}
```

### Test commands and output

```bash
go test ./...                  # concise result for every package
go test -v ./...               # show every test name and PASS/FAIL
go test ./cmd                  # test only cmd
go test -v ./cmd -run TestSelectChat  # run one named test
go test -v -count=1 ./...      # verbose and bypass test cache
```

The default output is intentionally concise. Verbose output looks like:

```text
=== RUN   TestSelectChat
--- PASS: TestSelectChat (0.00s)
PASS
ok   github.com/TheMoeaegon/whatsapp-tui/cmd
```

The Go tool reports individual test names in verbose mode rather than a
separate total-count summary. In this example there is one test function and
one passing test. `-count=1` forces execution when Go would otherwise report a
cached result.

GoLand uses this same standard testing system. Its test runner and test panel
are convenient, but underneath it runs commands such as `go test ./cmd`.
