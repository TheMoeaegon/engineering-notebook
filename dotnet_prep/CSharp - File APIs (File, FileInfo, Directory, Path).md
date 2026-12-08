---
title: C# - File APIs (File, FileInfo, Directory, Path)
tags: [csharp, system-io, file, fileinfo, directory, path, interview]
aliases: [File class, FileInfo, DirectoryInfo, Directory, Path class, File.ReadAllText, File APIs]
created: 2026-12-01
status: reviewed
---

# C# - File APIs (`File`, `FileInfo`, `Directory`, `Path`)

> [!abstract] One-line summary
> The **File APIs** are **ready-made helper methods** for everyday file work (check if a file exists, read all text, write, copy, move, delete, build paths). They wrap streams for you, so you can "read a text file, do some stuff, and move on", as long as the file **fits comfortably in memory**.

> [!info] Language vs runtime vs library
> These are **library** types in `System.IO` (Base Class Library), not language features.

Related: [[CSharp - Streams (System.IO)]] | [[CSharp - Static vs Instance]] | [[CSharp - Asynchronous Programming]] | [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]

---

## 1. Why Use the File API Instead of Streams?

Streams are important and very useful to understand, but sometimes you just want to **read a text file into memory, do some stuff, and then move on with your life**. The `File` API provides **common file methods** for .NET developers.

### 1.1 What the File API actually does for you

Methods like `File.ReadAllText` are **convenience wrappers around streams**. Internally they roughly do this:

```csharp
// What File.ReadAllText("file.txt") does for you, conceptually
using var stream = new FileStream("file.txt", FileMode.Open, FileAccess.Read);
using var reader = new StreamReader(stream);
string content = reader.ReadToEnd();
return content;
// stream/reader disposed automatically
```

```mermaid
flowchart LR
    A["Your code<br/>File.ReadAllText(path)"] --> B["File API<br/>opens FileStream<br/>reads everything<br/>closes + disposes"]
    B --> C["string result"]
    D["Your code<br/>FileStream + StreamReader"] --> E["You open, read in chunks,<br/>and dispose it yourself"]
```

### 1.2 File API vs Stream

| | **File API** (`File.ReadAllText`, ...) | **Stream** (`FileStream`, `StreamReader`) |
|---|---|---|
| **Code size** | One line | Several lines + `using` |
| **Opening / closing / disposing** | **Done for you** | **You** must `using` it |
| **Memory use** | Loads the **whole file** into memory | **Chunk by chunk**, constant memory |
| **Best for** | **Small to medium** files, quick scripts, config, simple tasks | **Large files**, data arriving over time, processing as you go |
| **Control** | Limited (read all / write all) | Full (position, seek, buffer size, sharing, async mode) |
| **Mistakes it prevents** | Forgetting to dispose, forgetting to flush | n/a (you own those) |
| **Risk** | **Out of memory** on huge files | More code, more ways to go wrong |

### 1.3 When to use which

| Situation | Use |
|---|---|
| Read a small text/config/JSON file and move on | **`File.ReadAllText`** |
| Save a small string or list of lines | **`File.WriteAllText` / `WriteAllLines`** |
| Copy, move, delete, check existence | **`File.Copy` / `Move` / `Delete` / `Exists`** |
| Need file size, dates, or several operations on one file | **`FileInfo`** |
| Build or take apart a file path | **`Path`** |
| Huge file (hundreds of MB or more), or unknown size | **Stream** (or the lazy `File.ReadLines`) |
| Processing data as it arrives, compressing, encrypting, uploading | **Stream** |
| Need seeking, partial reads, custom buffering | **Stream** |

> [!tip] Rule of thumb
> Start with the **File API**. Move to a **stream** only when the file is **large**, you need **control**, or the data **arrives gradually**. See [[CSharp - Streams (System.IO)]].

> [!info] Remember
> The File API is about **convenience**, not a different technology. It's the same file system and the same streams underneath, with the boring parts (open, dispose) handled for you.

---

## 2. The `File` Class

The `File` class provides **static methods** for working with files.

> [!note] Add-on: static vs instance
> `File` is a **static class**: a bag of utility methods that take the path each time and keep no state. `FileInfo` (section 3) is its **instance** counterpart: an object that represents **one file**. Same idea as in [[CSharp - Static vs Instance]].

### 2.1 `File.Exists`

- Checks if a file exists at the specified path.

```csharp
bool exists = File.Exists("file.txt");
```

> [!warning] Add-on: `Exists` is only a snapshot
> - It returns `false` (never throws) if the file is missing, the path is invalid, **or you lack permission**. So `false` doesn't always mean "not there".
> - The file can appear, disappear, or be locked **right after** you check ("check-then-act" race). Don't rely on `Exists` for safety; **handle exceptions** (`FileNotFoundException`, `IOException`) around the real operation.
> - It returns `false` for a **directory** path. Use `Directory.Exists` for folders.

### 2.2 `File.ReadAllText` vs `File.ReadAllLines` vs `File.ReadAllBytes`

- **`ReadAllText`**: reads the contents of a file as a **single string**.
- **`ReadAllLines`**: reads the contents of a file and returns an **array of strings**, each representing a line in the file.
- **`ReadAllBytes`**: reads the contents of a file as a **byte array**.

```csharp
string content = File.ReadAllText("file.txt");
string[] lines = File.ReadAllLines("file.txt");
byte[] bytes = File.ReadAllBytes("file.txt");
```

| Method | Returns | Use for |
|---|---|---|
| `ReadAllText` | `string` | Whole text at once (JSON, config, templates) |
| `ReadAllLines` | `string[]` | Process line by line when the file is small |
| `ReadAllBytes` | `byte[]` | Binary files (images, PDFs) |

> [!tip] Add-on: the lazy alternative
> `File.ReadLines("file.txt")` returns a **lazy** `IEnumerable<string>` that reads **one line at a time** (it is a stream underneath), so it works for large files and combines with LINQ:
> ```csharp
> var errors = File.ReadLines("app.log").Where(l => l.Contains("ERROR"));
> ```
> `ReadAllLines` loads **every line into an array first**. See [[CSharp - LINQ]] (deferred execution).

> [!note] Add-on: encoding
> `ReadAllText` detects common encodings from a byte-order mark and otherwise assumes **UTF-8**. You can pass an `Encoding` explicitly if the file uses something else.

### 2.3 `File.WriteAllText` vs `File.AppendAllText` vs `File.WriteAllLines`

- **`WriteAllText`**: writes text to a file, **overwriting** the file if it already exists.
- **`AppendAllText`**: **appends** text to a file, **creating** the file if it doesn't exist.
- **`WriteAllLines`**: writes an array of strings to a file, each string being a **line** in the file.

```csharp
File.WriteAllText("file.txt", "Hello, World!");
File.AppendAllText("file.txt", "\nGoodbye, World!");
File.WriteAllLines("file.txt", new[] { "Hello", "World" });
```

| Method | If the file exists | If it doesn't exist |
|---|---|---|
| `WriteAllText` | **Overwrites** it | Creates it |
| `WriteAllLines` | **Overwrites** it | Creates it |
| `AppendAllText` | **Adds to the end** | Creates it |

> [!warning] Add-on: watch the example above
> The three lines use the **same file**, so each `Write...` call **replaces** what the previous one wrote. After all three, the file contains only `Hello` and `World`. In real code use different files, or `Append...` when you want to keep existing content.

> [!tip] Add-on: more write helpers
> - `File.WriteAllBytes(path, bytes)` for binary data.
> - `File.AppendAllLines(path, lines)` appends lines and handles the **line endings** for you. Prefer it (or `Environment.NewLine`) over hard-coding `"\n"`, since line endings differ between operating systems.
> - Writing is **UTF-8 without a BOM** by default.

### 2.4 `File.Copy`

- Copies an existing file to a new file, **optionally overwriting** the destination file.

```csharp
File.Copy("source.txt", "destination.txt");
```

> [!warning] Add-on: it won't overwrite by default
> If `destination.txt` already exists, the call above throws an `IOException`. To replace it:
> ```csharp
> File.Copy("source.txt", "destination.txt", overwrite: true);
> ```

### 2.5 `File.Move`

- Moves a file to a new location, **optionally overwriting** the destination file.

```csharp
File.Move("source.txt", "destination.txt");
```

> [!note] Add-on
> - Same rule as `Copy`: throws if the destination exists, unless you pass `overwrite: true` (available in modern .NET).
> - **Move is also how you rename a file** (move it to a new name in the same folder).
> - The source file is gone after a move; the destination folder must already exist.

### 2.6 `File.Delete`

- Deletes a specified file.

```csharp
File.Delete("file.txt");
```

> [!note] Add-on
> - If the **file** doesn't exist, **no exception** is thrown (so you don't need an `Exists` check first).
> - If the **folder** in the path doesn't exist, it throws `DirectoryNotFoundException`.
> - It throws if the file is **in use** (`IOException`) or you lack permission (`UnauthorizedAccessException`). Deletion is **permanent** (no recycle bin).

### 2.7 Summary table of `File` methods

| Task | Method | Notes |
|---|---|---|
| Check existence | `Exists` | Snapshot only |
| Read everything | `ReadAllText`, `ReadAllLines`, `ReadAllBytes` | Loads whole file |
| Read lazily | `ReadLines` | One line at a time |
| Write (overwrite) | `WriteAllText`, `WriteAllLines`, `WriteAllBytes` | Replaces existing |
| Append | `AppendAllText`, `AppendAllLines` | Keeps existing |
| Copy / Move / Delete | `Copy`, `Move`, `Delete` | `overwrite` flag on Copy/Move |
| Get a stream | `OpenRead`, `Create`, `OpenWrite`, `OpenText`, `AppendText` | Bridge to [[CSharp - Streams (System.IO)]] |

---

## 3. The `FileInfo` Class

The `FileInfo` class provides **instance** methods and properties for working with files.

### 3.1 `new FileInfo`

Creates a new `FileInfo` instance for a specified file path.

```csharp
var fileInfo = new FileInfo("file.txt");
```

> [!note] Add-on
> Creating a `FileInfo` does **not** touch the file system and doesn't create or open the file. It just holds the path (and cached info).

### 3.2 Common Properties

- **`Length`**: gets the size of the file in **bytes**.
- **`CreationTime`**: gets or sets the creation date and time of the file.
- **`LastAccessTime`**: gets or sets the date and time the file was last accessed.

```csharp
var fileInfo = new FileInfo("file.txt");
Console.WriteLine(fileInfo.Length);
Console.WriteLine(fileInfo.CreationTime);
Console.WriteLine(fileInfo.LastAccessTime);
```

| More useful properties | Meaning |
|---|---|
| `Exists` | Does the file exist (as of the last refresh) |
| `Name` / `FullName` | File name / full path |
| `Extension` | e.g. `.txt` |
| `DirectoryName` / `Directory` | Containing folder |
| `LastWriteTime` | When the file content last changed (usually more useful than access time) |
| `IsReadOnly` | Read-only flag |

> [!warning] Add-on: gotchas
> - `Length` throws `FileNotFoundException` if the file doesn't exist. Check `fileInfo.Exists` first.
> - `FileInfo` **caches** its values. If the file changes afterwards, call `fileInfo.Refresh()` to reload.
> - `LastAccessTime` may **not be updated** on some systems (access-time tracking is often turned off for performance), so don't rely on it. `LastWriteTime` is more reliable.

### 3.3 Common Methods

- **`Delete`**: deletes the file represented by the `FileInfo` instance.

```csharp
fileInfo.Delete();
```

> [!tip] Add-on: other methods
> `CopyTo(dest)`, `MoveTo(dest)`, `OpenRead()`, `OpenWrite()`, `OpenText()`, `Refresh()`. Same operations as `File`, but called **on the object**.

### 3.4 `File` vs `FileInfo`

| | `File` (static) | `FileInfo` (instance) |
|---|---|---|
| Usage | `File.Delete("a.txt")` | `new FileInfo("a.txt").Delete()` |
| Holds state? | No, path passed every call | **Yes**, one file, cached metadata |
| Best for | **One quick operation** | **Several operations / metadata** on the same file |
| Metadata (size, dates) | Separate static calls (`File.GetCreationTime`...) | **Properties** (`Length`, `CreationTime`...) |
| Reading text conveniently | **`ReadAllText`** etc. | Use `File` or open a stream |

---

## 4. `Directory` and `DirectoryInfo`

The `DirectoryInfo` and `Directory` classes provide methods for working with **directories** (folders). Same pairing as above: **`Directory` = static**, **`DirectoryInfo` = instance**.

### 4.1 `Directory.CreateDirectory`

Creates a directory and **any subdirectories** specified in the path. If the directory already exists, **no action is taken**, so it's safe to call this method multiple times.

```csharp
Directory.CreateDirectory("newDirectory");
```

> [!tip] Add-on: useful `Directory` methods
> | Method | Does |
> |---|---|
> | `Directory.Exists(path)` | Does the folder exist |
> | `Directory.GetFiles(path)` | **Array** of file paths in the folder |
> | `Directory.EnumerateFiles(path)` | **Lazy** sequence of file paths (better for big folders, works with LINQ) |
> | `Directory.GetDirectories(path)` | Subfolders |
> | `Directory.Delete(path, recursive: true)` | Deletes a folder (and contents if `recursive`) |
> | `Directory.GetCurrentDirectory()` | The current working directory |
>
> ```csharp
> Directory.CreateDirectory("logs/2026/12");                       // creates the whole chain
> var txtFiles = Directory.EnumerateFiles("logs", "*.txt", SearchOption.AllDirectories);
> ```
> `Directory.Delete` on a non-empty folder throws unless `recursive: true`. And that delete is **permanent**.

---

## 5. The `Path` Class

The `Path` class provides **static methods for manipulating path strings**. It only works with the **text** of paths. It does **not** check that the file exists or touch the disk (except `GetTempFileName`).

### 5.1 `Path.Combine`

Combines two or more strings into a path.

```csharp
string path = Path.Combine("directory", "file.txt");

//output: "directory\file.txt"
```

> [!warning] Add-on: the separator depends on the OS
> The output `directory\file.txt` is what you get on **Windows**. On Linux and macOS it's `directory/file.txt`. That is the point of `Path.Combine`: it uses the **right separator for the current OS**, so **never build paths with string concatenation** (`"folder" + "\\" + "file.txt"`).
>
> **Gotcha:** if a later part is an **absolute (rooted) path**, `Combine` **discards everything before it**:
> ```csharp
> Path.Combine("data", "/etc/passwd");   // "/etc/passwd"  (the "data" part is dropped)
> ```
> This matters when combining with **user input** (a path-traversal risk). `Path.Join` simply joins without this behavior.

### 5.2 `Path.GetDirectoryName`

Gets the directory information for the specified path string.

```csharp
string directory = Path.GetDirectoryName("file.txt");
```

| Input | Result |
|---|---|
| `"folder/sub/file.txt"` | `"folder/sub"` |
| `"file.txt"` (no folder) | `""` (empty string) |
| root path (e.g. `"/"`) | `null` |

> [!note] Add-on
> For the example above, the result is an **empty string** because `"file.txt"` has no directory part.

### 5.3 `Path.GetExtension`

Gets the extension of the specified path string.

```csharp
string extension = Path.GetExtension("file.txt");   // ".txt"  (includes the dot)
```

### 5.4 `Path.GetRandomFileName`

Gets a random file name.

```csharp
string randomFileName = Path.GetRandomFileName();
```

> [!note] Add-on
> Returns **only a name** (something like `x3k9q2ab.f7c`). **No file is created** and it has no folder. Handy for building unique names.

### 5.5 `Path.GetTempFileName`

Gets the full path to a temporary file. This file is **actually created** inside of the user's temp directory. Useful for creating a temporary file and then deleting it after the program is done using it.

```csharp
string tempFileName = Path.GetTempFileName();
```

> [!tip] Add-on: clean up, or build your own temp path
> - It creates a **0-byte file** and **nothing deletes it for you**. Delete it when done (use `try` / `finally`).
> - For more control, combine pieces yourself:
> ```csharp
> string tempPath = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName());
> ```

### 5.6 Other handy `Path` methods

| Method | Example result |
|---|---|
| `Path.GetFileName("a/b/file.txt")` | `"file.txt"` |
| `Path.GetFileNameWithoutExtension("a/b/file.txt")` | `"file"` |
| `Path.ChangeExtension("file.txt", ".md")` | `"file.md"` |
| `Path.GetFullPath("file.txt")` | Absolute path (based on the current directory) |
| `Path.IsPathRooted(path)` | `true` if absolute |
| `Path.GetTempPath()` | The temp folder |
| `Path.Join(a, b)` | Joins parts without the "rooted part wins" behavior |

---

## 6. Async Versions and Exceptions

### 6.1 Async versions
In async code, prefer the `Async` versions of the read/write helpers (see [[CSharp - Asynchronous Programming]]):

```csharp
string content = await File.ReadAllTextAsync("file.txt");
await File.WriteAllTextAsync("out.txt", content);
string[] lines = await File.ReadAllLinesAsync("file.txt");
byte[] bytes = await File.ReadAllBytesAsync("file.bin");
```

> [!note] Note
> `ReadAllTextAsync`, `ReadAllLinesAsync`, `ReadAllBytesAsync`, `WriteAllTextAsync`, `WriteAllLinesAsync`, `WriteAllBytesAsync`, `AppendAllTextAsync` exist. `Exists`, `Copy`, `Move` and `Delete` have **no async versions** (they're quick metadata operations).

### 6.2 Common exceptions

| Exception | Typical cause |
|---|---|
| `FileNotFoundException` | File doesn't exist |
| `DirectoryNotFoundException` | A folder in the path doesn't exist |
| `IOException` | File in use/locked, destination already exists, disk problems |
| `UnauthorizedAccessException` | No permission (or the path is a directory) |
| `ArgumentException` | Invalid characters or empty path |

---

## 7. Pitfalls

> [!warning] Watch out
> - **Loading huge files** with `ReadAllText` / `ReadAllBytes` / `ReadAllLines`: memory spike. Use a stream or `File.ReadLines`.
> - **Relative paths** (`"file.txt"`) resolve against the **current working directory**, which is **not necessarily the folder of your `.exe`**. Use `AppContext.BaseDirectory` (or `Path.Combine(AppContext.BaseDirectory, "file.txt")`) when you need the app's location.
> - **Building paths with `+` and hard-coded `\` or `/`:** breaks across operating systems. Use `Path.Combine`.
> - **`Path.Combine` with a rooted second argument** drops the first part (security risk with user input).
> - **`WriteAllText` overwrites silently.** Use `AppendAllText` to keep content.
> - **`Copy` / `Move` throw if the destination exists** unless `overwrite: true`.
> - **`File.Exists` then act:** race condition. Handle exceptions instead.
> - **`FileInfo` stale values:** call `Refresh()`.
> - **Forgetting to delete temp files** from `GetTempFileName`.
> - **Blocking `ReadAll*` calls in async code:** use the `Async` versions.
> - **Hard-coding `"\n"`** for new lines: use `Environment.NewLine` or `AppendAllLines`.
> - **Not handling exceptions** (locked file, missing folder, permissions).

---

## 8. Interview Section

### 8.1 Main question: "What's the difference between the `File` API and using streams? When would you use each?"

> [!quote] Say this (45-60 sec answer)
> "The `File` class is a set of **static convenience methods** (`ReadAllText`, `WriteAllText`, `Copy`, `Move`, `Delete`, `Exists`...) built on top of streams. They **open the file, do the whole operation, and close and dispose it for me**, so there's no `using` or buffering code to write. The trade-off is that `ReadAllText` and friends **load the whole file into memory**, so they suit **small to medium files**.
>
> I use **streams** when the file is **large**, when data arrives gradually, or when I need control like seeking, custom buffers, compression or encryption, because streams process data **in chunks** with constant memory. For large text files I can use `File.ReadLines`, which is a lazy stream underneath.
>
> `FileInfo` is the instance version of `File`, useful for **metadata** like size and dates or several operations on one file. And I always build paths with **`Path.Combine`**, never string concatenation, so it works across operating systems."

### 8.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- Do I need `using` with `File.ReadAllText`?
> No. The method opens, reads and disposes the underlying stream itself, which is one of the reasons to use it. You only need `using` when you create a stream or reader yourself (`File.OpenRead`, `new StreamReader`, etc.).

> [!question]- `ReadAllText` vs `ReadAllLines` vs `ReadAllBytes`?
> `ReadAllText` returns one `string`; `ReadAllLines` returns a `string[]` with one item per line; `ReadAllBytes` returns a `byte[]` (for binary files). All three load the entire file into memory.

> [!question]- `ReadAllLines` vs `ReadLines`?
> `ReadAllLines` reads everything into an array immediately. `ReadLines` returns a lazy `IEnumerable<string>` that reads line by line, so it's memory-friendly and works well with LINQ.

> [!question]- `WriteAllText` vs `AppendAllText`?
> `WriteAllText` creates the file or **overwrites** existing content. `AppendAllText` **adds** to the end (and creates the file if needed).

> [!question]- What happens when `File.Copy` or `File.Move` targets an existing file?
> They throw an `IOException` unless you pass `overwrite: true`.

> [!question]- Does `File.Delete` throw if the file doesn't exist?
> No, it silently does nothing. It does throw `DirectoryNotFoundException` if the folder doesn't exist, and `IOException` if the file is in use.

> [!question]- `File` vs `FileInfo`?
> `File` is static: pass the path for every call, best for one quick operation. `FileInfo` is an instance that represents one file, exposes metadata as properties (`Length`, `CreationTime`) and caches them, best for several operations on the same file.

> [!question]- Why use `Path.Combine` instead of concatenating strings?
> It inserts the correct directory separator for the current operating system and handles extra or missing separators. Hand-built strings with `\` or `/` break across platforms.

> [!question]- What is the gotcha with `Path.Combine("data", "/etc/passwd")`?
> A rooted (absolute) later argument replaces everything before it, so the result is `/etc/passwd`. That can be a security problem with user-supplied input.

> [!question]- What does `Path.GetTempFileName` do?
> It creates a zero-byte temp file in the user's temp directory and returns its full path. You must delete it yourself when done.

> [!question]- Is `File.Exists` a safe guard before reading?
> Only as a hint. The file can change between the check and the read, and `Exists` also returns `false` for permission or path problems. Handle exceptions around the actual operation.

> [!question]- How do you read a very large file?
> Don't use `ReadAllText`. Use a `StreamReader` / `FileStream` in a loop, or `File.ReadLines` for line-by-line processing, so only a small amount is in memory at a time.

### 8.3 Self-test (cover the answers)

- [ ] Why would you use `File.ReadAllText` instead of a `FileStream` + `StreamReader`? When would you switch back?
- [ ] What does the File API do for you behind the scenes?
- [ ] Write one-liners to read text, write text, append text, copy, move, and delete a file.
- [ ] What happens if `Copy` targets an existing file?
- [ ] `File` vs `FileInfo`: give one situation for each.
- [ ] What does `Directory.CreateDirectory` do if the folder already exists?
- [ ] Why use `Path.Combine`, and what is its rooted-path gotcha?
- [ ] `GetRandomFileName` vs `GetTempFileName`: which creates a file?
- [ ] Why can `File.Exists` followed by a read still fail?

---

## 9. Quick Summary

```
WHY FILE API     convenience wrappers around streams | opens/reads/closes/disposes for you
                 small-medium files -> File API | large / gradual / need control -> Stream

FILE (static)    Exists | ReadAllText/Lines/Bytes | WriteAllText/Lines | AppendAllText | Copy | Move | Delete
                 ReadLines = lazy | Copy/Move: overwrite flag | Delete: no error if file missing
FILEINFO         instance for ONE file | Length, CreationTime, LastWriteTime | Refresh() | Delete()
DIRECTORY        CreateDirectory (safe to repeat, creates whole chain) | GetFiles / EnumerateFiles (lazy)
PATH             string manipulation only | Combine (OS-correct separator, rooted arg wins) | GetExtension (".txt")
                 GetDirectoryName | GetRandomFileName (name only) | GetTempFileName (creates 0-byte file)

ASYNC            ReadAllTextAsync / WriteAllTextAsync ... | no async for Exists/Copy/Move/Delete
PITFALLS         huge files in memory | relative path != exe folder | no "+" path building | Exists is a snapshot
```

---

## 10. Related Notes
- [[CSharp - Streams (System.IO)]]
- [[CSharp - Static vs Instance]]
- [[CSharp - Asynchronous Programming]]
- [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]
- [[CSharp - LINQ]]
