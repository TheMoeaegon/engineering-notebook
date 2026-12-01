What is Api stands for?
\- Application Programming Inferface allow us to build application that talks to each other. and when he heard term interface we should think of the surface area of potential interaction for an app. it can be our one app with separate codebase like frotntend and backend or two different app communicating with each other.

normally we create an app and we expose different capabilites to outside world to interact with our app.

Types of Apis
- REST API
- SOAP
- GraphQl
- gRPC
- WebSockets

- Why we do pagination?
	\- because  deserialization and serialization are expensive operation (resource heavy                 operation) which can delay in our api can have our performance impact .
	\-  because of pagination network and client are not overwhelmed. and client and sever                perform better

	\- Response strucuture of lists
		![[response_lilst.png]]

	In Typical list api. we have pagination, sorting and filtering. for pagination we have page, total and total pages and for sorting we by sortBy and sortOrder. all these field should have sane defaults and server always have to sort the response in some order for consistent repsonse send to client.

for any resource lets say we have organization resources we can have typical: List org, Create org,
Get Org, Update org, delete org

###### Things we need to remember when designing good apis

- Interactive documentation
- Make it intutive and  consistent
- Provide sane defaults
- Avoid abbreviationsk
-
