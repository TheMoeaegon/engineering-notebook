### Why database?

- database is a way to persist information across different session.
- Persistent

### What is database?

Any kind of structure storage can be consider as a database. contact list on mobile phone, simple text file where we write notes, different storage on browser all can be consider basic database.
So, from the above example and pattern we can say database is some kind of persistent system which offers ways to create, read, update and delete data from it.

#### What is database in context of backend system, server or developers?

disk-based database. example are ssd, hdd.

\- **Why disk based storage?**
- it is relatively cheap compared to others means of storage like RAM.
- we don't use primary memory like ram for storing data although they are fast because they are expensive compared to disk storage like hdd and sdd.
- so most of the traditional database like relational and no sql database are based on disk based storage or secondary storage because they offer more capacity at less price but at cost of less speed.
- so, we are trading off speed vs space.

### What is DBMS?

- Just storing our data in some kind of disk based storage is not enough. we need a way to retrieve data from it or make changes to that data or deleting that data. All these different operations should be done in a very efficient way because we are talking of large no of data. So, dbms software is responsible to provide the efficient crud operations to users.
- So, on high level dbms software has two responsibility. storing the data and providing different operation to users.

The responsibility of dbms are:
1. Organization
2. Access - Crud
3. Integrity
