---
title: C# - Streams (System.IO)
tags: [csharp, stream, system-io, filestream, memorystream, streamreader, async, dispose, interview]
aliases: [Stream, Streams, FileStream, MemoryStream, StreamReader, StreamWriter, System.IO streams]
created: 2026-12-01
status: reviewed
---

# C# - Streams (System.IO)

> [!abstract] One-line summary
> A **stream** is an abstraction for a **sequence of bytes you read or write piece by piece**, from or to some **backing store** (a file, memory, the network). You don't need the whole data in memory at once, and the same `Stream` API works for every source.

> [!info] Language vs runtime vs library
> Streams are **library** types in the Base Class Library (`System.IO`), not a language feature. The language only gives you `using` / `await using` and `async` / `await` to work with them safely.

Related: [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]] | [[CSharp - Unmanaged Resources and Why Dispose Exists]] | [[CSharp - Asynchronous Programming]] | [[CSharp - LINQ]]

---

## 0. Mental Model

> [!tip] Analogy: water through a pipe
> You don't carry a whole lake to your house. Water **flows through a pipe**, and you take it **a bit at a time**. A stream is the pipe: bytes flow from a **source** (file, network) to you, or from you to a **destination**. You can also **attach filters** to the pipe (compression, encryption, buffering), and the water still flows the same way.
> Watching a video **stream** vs **downloading the entire file first** is the same idea.

| Concept | Meaning |
|---|---|
| **Sequence of bytes** | A stream deals in raw bytes (`byte`), not text or objects |
| **Backing store** | Where the bytes actually live: disk, memory, network socket |
| **Sequential** | You normally move forward through it (some streams also allow jumping with `Seek`) |
| **Chunked access** | Read/write a piece at a time (a **buffer**), so memory use stays small |

---

## 1. Why Streams?

| Reason | Explanation |
|---|---|
| **Memory efficiency** | Process a 5 GB file without loading 5 GB into memory |
| **One API, many sources** | Same `Read` / `Write` for files, memory, network, compressed data |
| **Composable** | Wrap one stream in another (decorators): file → buffer → gzip → text reader |
| **Start early** | Begin processing (or sending) data before all of it has arrived |

### 1.1 Stream vs `byte[]` vs `string`

| You have... | Use | Why |
|---|---|---|
| Small data that fits comfortably in memory | `File.ReadAllText`, `File.ReadAllBytes` | Simplest code |
| Large data, or unknown size | **Stream** (or `File.ReadLines`) | Constant memory use |
| Data arriving over time (network, uploads) | **Stream** | You can't have it all yet |
| Need to pass data between APIs that expect `Stream` | **Stream** (maybe `MemoryStream`) | Common interface |

---

## 2. The `Stream` Class

`System.IO.Stream` is an **abstract base class**. You rarely create a plain `Stream`; you use a concrete type (`FileStream`, `MemoryStream`, ...) and often pass it around as `Stream`.

```mermaid
flowchart TD
    S["Stream<br/>abstract base class"] --> F["FileStream<br/>files"]
    S --> M["MemoryStream<br/>in-memory bytes"]
    S --> N["NetworkStream<br/>sockets"]
    S --> B["BufferedStream<br/>adds buffering"]
    S --> G["GZipStream<br/>compression"]
    S --> C["CryptoStream<br/>encryption"]
```

### 2.1 Capabilities (not every stream can do everything)

| Property | Meaning |
|---|---|
| `CanRead` | You can read bytes from it |
| `CanWrite` | You can write bytes to it |
| `CanSeek` | You can jump to a position (`Seek`, `Position`, `Length`) |

> [!warning] Check capabilities, don't assume
> A `FileStream` can usually seek. A `NetworkStream` **cannot** (data arrives once, forward only). Calling `Seek`, `Length` or `Position` on a non-seekable stream throws `NotSupportedException`.

### 2.2 Key members

| Member | What it does |
|---|---|
| `Read(buffer, offset, count)` / `ReadAsync` | Reads **up to** `count` bytes into the buffer. Returns how many bytes were read, **`0` = end of stream** |
| `Write(buffer, offset, count)` / `WriteAsync` | Writes bytes from the buffer |
| `Flush()` / `FlushAsync()` | Pushes buffered data to the underlying destination |
| `Seek(offset, origin)` | Moves the position (if `CanSeek`) |
| `Position`, `Length` | Current location and total size (if `CanSeek`) |
| `CopyTo(dest)` / `CopyToAsync(dest)` | Copies everything from this stream to another |
| `Dispose()` / `DisposeAsync()` / `Close()` | Releases the underlying resource (`Close` and `Dispose` do the same thing) |

> [!info] Remember
> `Stream` implements **`IDisposable`** and **`IAsyncDisposable`**. It almost always wraps something that needs releasing (a file handle, a socket), so **always `using` it**. Why: [[CSharp - Unmanaged Resources and Why Dispose Exists]].

---

## 3. Kinds of Streams

### 3.1 Backing-store streams (they connect to a real source)

| Type | Backing store | Typical use |
|---|---|---|
| `FileStream` | A file on disk (holds an OS **file handle**) | Reading/writing files |
| `MemoryStream` | A `byte[]` in memory | Tests, converting `byte[]` to/from `Stream`, building data in memory |
| `NetworkStream` | A network socket | Low-level TCP communication |
| HTTP content streams | HTTP response/request body | `HttpClient` downloads/uploads |

### 3.2 Decorator (wrapper) streams (they wrap **another stream** and add behavior)

| Type | Adds |
|---|---|
| `BufferedStream` | Buffering (fewer, larger reads/writes) |
| `GZipStream` / `DeflateStream` / `BrotliStream` | Compression and decompression |
| `CryptoStream` | Encryption and decryption |
| `SslStream` | TLS/SSL security over another stream |

### 3.3 Helpers that sit on top of a stream (these are not `Stream` types)

| Type | Works with | Purpose |
|---|---|---|
| `StreamReader` / `StreamWriter` | **Text** | Read/write characters and lines (handles encoding) |
| `BinaryReader` / `BinaryWriter` | **Primitive values** | Read/write `int`, `double`, `string` in binary form |

```mermaid
flowchart LR
    A["File on disk"] --> B["FileStream<br/>bytes"] --> C["GZipStream<br/>decompress"] --> D["StreamReader<br/>text lines"] --> E["Your code"]
```

> [!tip] Add-on: the decorator idea
> Each layer wraps the previous one and exposes the same simple interface. That's why you can add compression or encryption to a file or network connection **without changing the code that reads or writes**.

---

## 4. Bytes vs Text (Encoding)

A `Stream` only knows **bytes**. To work with **text** you must convert between characters and bytes using an **encoding** (UTF-8 is the default and the usual choice).

```csharp
byte[] bytes = Encoding.UTF8.GetBytes("héllo");     // text -> bytes
string text  = Encoding.UTF8.GetString(bytes);      // bytes -> text
```

`StreamReader` and `StreamWriter` do this for you:

| | Reads/writes | Encoding |
|---|---|---|
| `Stream` | Bytes | n/a |
| `StreamReader` / `StreamWriter` | Characters, lines | UTF-8 by default (can be changed) |

> [!warning] Encoding mismatch
> Reading a file with a different encoding than it was written with produces garbled characters (like `Ã©` instead of `é`). Be explicit when you control both sides.

---

## 5. `FileStream`: Reading and Writing Files

### 5.1 Opening: `FileMode`, `FileAccess`, `FileShare`

```csharp
var stream = new FileStream("data.bin", FileMode.Open, FileAccess.Read, FileShare.Read);
```

| `FileMode` | Behavior |
|---|---|
| `CreateNew` | Creates a new file; **throws** if it already exists |
| `Create` | Creates a new file; **overwrites** if it exists |
| `Open` | Opens an existing file; **throws** `FileNotFoundException` if missing |
| `OpenOrCreate` | Opens if it exists, otherwise creates |
| `Truncate` | Opens an existing file and **empties** it |
| `Append` | Opens (or creates) and moves to the **end** (write-only) |

| Setting | Meaning |
|---|---|
| `FileAccess` | `Read`, `Write` or `ReadWrite`: what **you** will do |
| `FileShare` | What **other** processes may do while you have it open (`None`, `Read`, `Write`, `ReadWrite`, `Delete`) |

> [!note] Add-on: why `FileShare` matters
> If you forget to dispose a `FileStream`, its file handle stays open and the file can stay **locked** for others (see [[CSharp - Unmanaged Resources and Why Dispose Exists]]). `FileShare` controls how much sharing is allowed while it's legitimately open.

### 5.2 Reading in chunks

```csharp
using var stream = new FileStream("data.bin", FileMode.Open, FileAccess.Read);

byte[] buffer = new byte[4096];
int bytesRead;

while ((bytesRead = stream.Read(buffer, 0, buffer.Length)) > 0)
{
    // Process ONLY buffer[0 .. bytesRead - 1]
}
```

> [!warning] Always use the returned count
> `Read` may return **fewer bytes than you asked for** (even if more data exists). Only the first `bytesRead` bytes of `buffer` are valid. A return value of `0` means the **end of the stream**. Ignoring the count is one of the most common stream bugs.

### 5.3 Reading asynchronously

```csharp
await using var stream = new FileStream(
    "data.bin", FileMode.Open, FileAccess.Read, FileShare.Read,
    bufferSize: 4096, useAsync: true);

var buffer = new byte[4096];
int bytesRead;

while ((bytesRead = await stream.ReadAsync(buffer)) > 0)
{
    // process buffer[0 .. bytesRead - 1]
}
```

> [!tip] Add-on: async notes
> - Inside async methods, use `ReadAsync` / `WriteAsync` / `FlushAsync` / `CopyToAsync` instead of the blocking versions. See [[CSharp - Asynchronous Programming]] ("favor async APIs").
> - For **truly asynchronous file I/O**, open the `FileStream` with `useAsync: true` (or `FileOptions.Asynchronous`). Otherwise the async methods may fall back to doing the work on a thread-pool thread.
> - The `ReadAsync(buffer)` form uses `Memory<byte>`, the preferred modern overload (works directly with a `byte[]`).
> - Prefer `await using` so the stream's disposal can also be asynchronous.

### 5.4 Writing

```csharp
await using var stream = new FileStream("out.bin", FileMode.Create, FileAccess.Write);

byte[] data = { 1, 2, 3, 4, 5 };
await stream.WriteAsync(data);
// disposing the stream flushes any buffered bytes and releases the file handle
```

### 5.5 Convenience helpers on `File`

| Method | Returns | Loads whole file? |
|---|---|---|
| `File.ReadAllText(path)` | `string` | **Yes** |
| `File.ReadAllBytes(path)` | `byte[]` | **Yes** |
| `File.ReadAllLines(path)` | `string[]` | **Yes** |
| `File.ReadLines(path)` | `IEnumerable<string>` | **No**, **lazy**, line by line |
| `File.OpenRead(path)` | `FileStream` (read) | No, it's a stream |
| `File.Create(path)` | `FileStream` (write, overwrites) | No |
| `File.OpenText(path)` | `StreamReader` | No |
| `*Async` versions (`ReadAllTextAsync`...) | `Task` of the above | Same as non-async |

> [!info] Connection to LINQ
> `File.ReadLines` is **lazy** (deferred execution) and returns `IEnumerable<string>`, so it chains nicely with LINQ without loading the file:
> ```csharp
> var errors = File.ReadLines("app.log")
>                  .Where(line => line.Contains("ERROR"))
>                  .Take(10);              // reads only as many lines as needed
> ```
> `File.ReadAllLines` would load **every line** into an array first. See [[CSharp - LINQ]] section 3.

---

## 6. `StreamReader` and `StreamWriter` (Text)

```csharp
// Read line by line (memory friendly)
using var reader = new StreamReader("log.txt");
string? line;
while ((line = reader.ReadLine()) != null)
{
    Console.WriteLine(line);
}
```

```csharp
// Write text asynchronously
await using var writer = new StreamWriter("out.txt", append: false);
await writer.WriteLineAsync("Hello");
await writer.WriteLineAsync("World");
```

```csharp
// Async reading
using var reader2 = new StreamReader("log.txt");
string? line2;
while ((line2 = await reader2.ReadLineAsync()) != null)
{
    Console.WriteLine(line2);
}
string everything = await reader2.ReadToEndAsync();   // whole remaining text at once
```

> [!warning] Detail: `await using` and readers vs writers
> `StreamWriter` supports `await using` (it implements `IAsyncDisposable`). `StreamReader` only implements `IDisposable`, so use a plain **`using`** for readers.

> [!note] Add-on: buffering and `Flush`
> `StreamWriter` **buffers** text and writes it to the underlying stream in batches. The data reaches the file when the buffer fills, when you call `Flush()`, or when you **dispose** the writer. Forgetting to dispose/flush can leave your last lines **unwritten**. (`AutoFlush = true` flushes every write but is slower.)

---

## 7. `MemoryStream`

A stream backed by a **`byte[]` in memory**. Useful when an API wants a `Stream` but your data is already in memory (or when you want to build data without touching disk).

```csharp
byte[] bytes = Encoding.UTF8.GetBytes("Hello");

using var ms = new MemoryStream(bytes);          // wrap existing bytes as a stream
using var reader = new StreamReader(ms);
string text = reader.ReadToEnd();                // "Hello"
```

```csharp
using var ms2 = new MemoryStream();
ms2.Write(bytes, 0, bytes.Length);

ms2.Position = 0;                                // IMPORTANT: rewind before reading
byte[] copy = ms2.ToArray();                     // all bytes written so far
```

> [!warning] The classic `MemoryStream` bug
> After writing, the **position is at the end**. If you then read (or pass the stream to something that reads from the current position), you get **nothing**. Reset with `ms.Position = 0;` (or `ms.Seek(0, SeekOrigin.Begin)`).

> [!note] Add-on
> `MemoryStream` holds no OS handle, so forgetting to dispose it isn't a real leak, but keep disposing it anyway for consistency. Note that the whole content **is** in memory, so it is not a way to handle huge data.

---

## 8. Decorator Example: Compressing a File

```csharp
await using var input = File.OpenRead("big.txt");
await using var output = File.Create("big.txt.gz");
await using var gzip = new GZipStream(output, CompressionMode.Compress);

await input.CopyToAsync(gzip);      // bytes flow: input -> gzip (compresses) -> output
```

> [!info] Remember
> - `CopyToAsync` moves data in chunks, so memory use stays small even for huge files.
> - Variables declared with `using` / `await using` are disposed in **reverse order**: `gzip` is disposed first, which **flushes the compressed data into `output`**, then `output` and `input` are closed. The order matters for decorators.

---

## 9. Streams with JSON and HTTP

### 9.1 JSON straight from a stream

```csharp
await using var stream = File.OpenRead("data.json");
var settings = await JsonSerializer.DeserializeAsync<Settings>(stream);
```

This is the same example as in [[CSharp - Asynchronous Programming]]. It's better than `File.ReadAllText` + `Deserialize` because the serializer reads **directly from the stream** without first creating a giant string.

### 9.2 Downloading with `HttpClient`

```csharp
using var response = await client.GetAsync(url, HttpCompletionOption.ResponseHeadersRead);
await using var body = await response.Content.ReadAsStreamAsync();
await body.CopyToAsync(fileStream);      // saves while downloading, without buffering it all
```

`ResponseHeadersRead` means "give me the response as soon as the headers arrive", so you can **stream the body** instead of waiting for it all.

---

## 10. Streams and Disposal (important)

| Rule | Why |
|---|---|
| **Always `using` / `await using` a stream** | It owns a handle/connection (see [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]) |
| Disposing **flushes** buffered data and releases the resource | Otherwise data may be lost and files stay locked |
| Disposing a wrapper (`StreamReader`, `StreamWriter`, `GZipStream`) **also disposes the stream it wraps** by default | Don't double-handle; but know it |
| Use the **`leaveOpen: true`** constructor option to keep the inner stream open | When you still need the underlying stream afterwards |
| **Whoever creates it, disposes it** | Ownership rule |

```csharp
using var inner = new MemoryStream();
using (var writer = new StreamWriter(inner, leaveOpen: true))
{
    writer.Write("Hello");
}                       // writer flushed and disposed, but 'inner' is still open
inner.Position = 0;     // we can keep using it
```

> [!warning] Pitfall: reading a stream twice
> Many streams are **forward-only** (network, HTTP bodies). Once read, the data is gone unless you copy it into a `MemoryStream` (or the stream supports `Seek`).

---

## 11. Pitfalls Summary

> [!warning] Watch out
> - **Ignoring the number of bytes `Read` returned.** Only that many bytes are valid.
> - **Forgetting `using`** on a `FileStream`: file stays locked, handle leaks.
> - **Forgetting to flush/dispose a writer:** last data may never reach the file.
> - **`MemoryStream` position at the end** after writing: rewind before reading.
> - **Loading huge files with `ReadAllText` / `ReadAllBytes`:** memory spike. Stream instead.
> - **Blocking APIs in async code:** use `ReadAsync` / `WriteAsync` and open with `useAsync: true` for real async I/O.
> - **Assuming every stream can seek:** check `CanSeek`.
> - **Encoding mismatch** between reader and writer.
> - **Wrapper disposes the inner stream:** use `leaveOpen: true` if you still need it.
> - **Reading a forward-only stream twice.**
> - **File sharing conflicts:** another process (or your own earlier undisposed stream) holds the file.

---

## 12. Interview Section

### 12.1 Main question: "What is a Stream in C#? When would you use one instead of reading the whole file?"

> [!quote] Say this (45-60 sec answer)
> "A `Stream` in `System.IO` is an abstraction for a **sequence of bytes** that you read or write **sequentially**, from a backing store such as a file, memory or the network. The same API (`Read`, `Write`, `Flush`, `CopyTo`) works for all of them, and streams can be **wrapped** in each other, for example a `FileStream` inside a `GZipStream` inside a `StreamReader`.
>
> I use streams when data is **large or arrives over time**, because I can process it in **chunks** with constant memory instead of loading everything, like `File.ReadAllText`. For text I use `StreamReader` / `StreamWriter`, which handle **encoding**. Streams usually hold a **file handle or connection**, so I always put them in a **`using`** / **`await using`**, which disposes and flushes them even if an exception occurs, and in async code I use `ReadAsync` / `WriteAsync`."

### 12.2 Follow-up Q&A

> [!tip] Click a question to expand its answer. Try answering out loud first.

> [!question]- What is the difference between `Stream`, `StreamReader` and `BinaryReader`?
> `Stream` deals in raw bytes. `StreamReader` wraps a stream to read **text** (characters and lines) with an encoding. `BinaryReader` wraps a stream to read **primitive values** (int, double, etc.) in binary form.

> [!question]- Why might `Read` return fewer bytes than the buffer size?
> `Read` returns whatever is available up to the requested count (e.g. data hasn't fully arrived, or the end of the file is near). Always use the returned count, and treat `0` as end of stream.

> [!question]- `FileStream` vs `MemoryStream`?
> `FileStream` is backed by a file and holds an OS file handle. `MemoryStream` is backed by a `byte[]` in memory, with no OS handle, useful for tests or converting between `byte[]` and `Stream`.

> [!question]- What is a decorator stream? Give an example.
> A stream that wraps another stream and adds behavior while exposing the same `Stream` API, such as `GZipStream` (compression), `CryptoStream` (encryption) or `BufferedStream` (buffering).

> [!question]- Why dispose a stream? What if I don't?
> A stream usually owns an unmanaged resource (file handle, socket). Without disposing, the file stays locked and the handle remains open until the GC finalizes it at an unpredictable time, and buffered writes may never be flushed.

> [!question]- `File.ReadAllLines` vs `File.ReadLines`?
> `ReadAllLines` loads every line into a `string[]` immediately. `ReadLines` returns a lazy `IEnumerable<string>` that reads line by line, so it's better for large files and works well with LINQ.

> [!question]- What does `CopyToAsync` do?
> Reads from one stream and writes to another in chunks, asynchronously, without loading all the data into memory.

> [!question]- Why does reading a `MemoryStream` return nothing after I wrote to it?
> The position is at the end after writing. Set `Position = 0` (or `Seek(0, SeekOrigin.Begin)`) before reading.

> [!question]- What does `CanSeek` tell you?
> Whether you can use `Seek`, `Position` and `Length`. Files and memory streams usually can; network and HTTP streams cannot.

> [!question]- What happens to the inner stream when you dispose a `StreamReader` or `StreamWriter`?
> It's disposed too by default. Use the `leaveOpen: true` constructor argument to keep it open.

> [!question]- How do you get truly asynchronous file I/O?
> Open the `FileStream` with `useAsync: true` (or `FileOptions.Asynchronous`) and use `ReadAsync` / `WriteAsync`.

> [!question]- Why is `JsonSerializer.DeserializeAsync(stream)` better than `Deserialize(File.ReadAllText(...))`?
> It reads directly from the stream without creating a large intermediate string, saving memory, and it doesn't block a thread.

### 12.3 Self-test (cover the answers)

- [ ] Define a stream in one sentence and give three kinds of backing store.
- [ ] Name three decorator streams and what each adds.
- [ ] Write a loop that reads a file in 4 KB chunks. What must you do with the returned count?
- [ ] What do `CanRead`, `CanWrite` and `CanSeek` tell you?
- [ ] Explain `FileMode.Create` vs `Open` vs `Append`.
- [ ] Why does `File.ReadLines` combine well with LINQ?
- [ ] What is the `MemoryStream` rewind bug?
- [ ] Why does disposal order matter with `GZipStream`?
- [ ] What does `leaveOpen` do?
- [ ] Why use `await using` / `ReadAsync` in an async method?

---

## 13. Quick Summary

```
STREAM         abstract sequence of BYTES | sequential | backing store: file, memory, network
WHY            constant memory | one API for many sources | composable | start processing early

CAPABILITIES   CanRead / CanWrite / CanSeek | Read returns bytes read, 0 = end
TYPES          backing: FileStream, MemoryStream, NetworkStream
               decorators: BufferedStream, GZipStream, CryptoStream, SslStream
               helpers (not Streams): StreamReader/Writer (text), BinaryReader/Writer (primitives)

TEXT           bytes need an Encoding (UTF-8 default) | StreamReader/Writer handle it
FILE HELPERS   ReadAllText/Bytes/Lines load everything | ReadLines is lazy | OpenRead/Create give streams
ASYNC          ReadAsync/WriteAsync/CopyToAsync | useAsync: true for real async file I/O

DISPOSE        always using / await using | flushes + releases handle | wrapper disposes inner (leaveOpen to keep)
PITFALLS       ignore bytesRead | forget Dispose/Flush | MemoryStream position | read forward-only stream twice
```

---

## 14. Related Notes
- [[CSharp - Dispose Pattern (IDisposable, using, IAsyncDisposable)]]
- [[CSharp - Unmanaged Resources and Why Dispose Exists]]
- [[CSharp - Asynchronous Programming]]
- [[CSharp - LINQ]]
- [[C# - System.Text.Json]]
- [[C# - HttpClient]]
