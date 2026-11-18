# Go concepts for whatsapp-tui

This note contains the Go language and tooling concepts learned while building
`whatsapp-tui`. Terminal and TUI concepts are documented separately in
`whatsapp-tui.md`.

## 1. Packages

A package is a group of Go files in the same directory that belong together.
The directory normally represents a package boundary.

```text
cmd/
├── main.go
└── helper.go
```

If both files begin with `package main`, they belong to the same package and
can use each other's functions directly.

All normal Go files in one directory should use the same package name. Mixing
`package main` and another package in the same directory is invalid.

### `package main`

Most packages are libraries that provide functionality for other packages.
`package main` is different: it tells Go to build an executable program.
An executable package must contain:

```go
func main() {
    // Program starts here.
}
```

The program flow is:

```text
operating system → package main → func main() → program work
```

The file does not have to be called `main.go`; the package name and the
`main()` function are what matter. `main.go` is simply the usual convention.

### Why use `cmd`?

Go does not require a `cmd` directory. This is valid for a small project:

```text
whatsapp-tui/
└── main.go
```

This is also valid:

```text
whatsapp-tui/
└── cmd/
    └── main.go
```

`cmd` is an organizational convention. It becomes useful when a repository
has multiple executables:

```text
cmd/
├── whatsapp-tui/
│   └── main.go
├── whatsapp-import/
│   └── main.go
└── whatsapp-debug/
    └── main.go
```

Each subdirectory can be a separate `package main`. For this learning project,
`cmd/main.go` is acceptable and keeps the starting structure simple.

## 2. Modules and `go.mod`

`go.mod` defines the Go module. A module is the boundary of a Go project. It
tells Go:

- the identity or import path of the project;
- which Go version the project uses;
- which external libraries it depends on; and
- how packages inside the project are imported.

Example:

```go
module github.com/TheMoeaegon/whatsapp-tui

go 1.27.3
```

The module name is usually the future repository URL. A local name such as
`module whatsapp-tui` also works, but the repository path is useful when the
project will eventually be published.

Without a module, Go can run one file:

```bash
go run main.go
```

But a real project will eventually have multiple packages, internal imports,
tests, and external dependencies. `go.mod` gives Go the information needed to
understand those relationships.

Create a module from the project root with:

```bash
go mod init github.com/TheMoeaegon/whatsapp-tui
```

Then a command in `cmd` can be run with:

```bash
go run ./cmd
```

`./cmd` means “the Go package located in the `cmd` directory.”

## 3. `go.sum`

When external libraries are added, Go may create `go.sum`. It contains checksums
used to verify downloaded dependencies.

- `go.mod` describes the dependencies the project needs.
- `go.sum` verifies the downloaded dependency contents.

There is no need for `go.sum` while the project has no external dependencies.

## 4. Useful Go commands

```bash
go run ./cmd       # compile and run without keeping a binary
go build -o whatsapp-tui ./cmd  # create an executable
./whatsapp-tui     # run the built executable
gofmt -w cmd/main.go          # format one file
gofmt -w .                    # format Go files under the project
go list ./...                 # list all packages in the module
go test ./...                # test every package
```

Go has an official formatter. Formatting is part of the normal Go workflow.

## 5. Makefile automation

Go does not have an npm-style `scripts` section in `go.mod`. A common small
project equivalent is a `Makefile`.

Typical targets are:

```make
format:
	gofmt -w .

test:
	go test ./...

run:
	go run ./cmd

dev: format test run
```

The command:

```bash
make dev
```

runs formatting, then tests, then the program. If formatting or testing fails,
the later command does not run. This is a one-time command, not a file-watching
development server like some `npm run dev` setups.
