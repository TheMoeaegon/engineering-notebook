## Understanding data types

Every value in C# has a **data type**, which tells the computer what kind of value it is. Some common data types are:

- **String (`string`)**: Text wrapped in quotes, like `"Blue"` or `"25"`. Even a number becomes text when it's inside quotes.
- **Integer (`int`)**: A whole number without quotes, like `25` or `100`. You can do math with these.

Why does this matter? C# treats these types differently. Adding two numbers performs arithmetic (`25 + 1` equals `26`). When either value is a string, the `+` operator joins the values as text instead. This is called **string concatenation**.