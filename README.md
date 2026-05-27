# GraphQL API with Apollo Server 4

A production-ready GraphQL API built with Node.js, TypeScript, Apollo Server 4, and JWT authentication.

## GraphQL vs REST

| Feature | REST | GraphQL |
|--------|------|---------|
| Data fetching | Multiple endpoints, fixed responses | Single endpoint, client specifies shape |
| Over-fetching | Common — you get all fields whether you need them or not | Never — you request only what you need |
| Under-fetching | Requires multiple round-trips for related data | Solved with nested queries in one request |
| Schema | Implicit (docs/OpenAPI) | Explicit, strongly typed, introspectable |
| Versioning | `/v1/users`, `/v2/users` | Evolve schema without versioning |
| N+1 queries | Handled manually per endpoint | Solved systematically with DataLoader |

## Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server (with hot reload)
npm run dev

# Build for production
npm run build
npm start
```

## GraphQL Playground

Visit `http://localhost:4000/graphql` in your browser to access the Apollo Sandbox (interactive playground).

## Example Queries

### Fetch all users
```graphql
query GetUsers {
  users {
    id
    name
    email
    createdAt
  }
}
```

### Fetch all posts with authors and comments
```graphql
query GetPosts {
  posts(limit: 3, offset: 0) {
    id
    title
    content
    createdAt
    author {
      id
      name
    }
    comments {
      id
      text
      author {
        name
      }
    }
  }
}
```

### Register a new user
```graphql
mutation Register {
  register(name: "Jane Doe", email: "jane@example.com", password: "secret123") {
    token
    user {
      id
      name
      email
    }
  }
}
```

### Login
```graphql
mutation Login {
  login(email: "alice@example.com", password: "password123") {
    token
    user {
      id
      name
    }
  }
}
```

### Create a post (requires auth header)

Set the HTTP header: `Authorization: Bearer <your_jwt_token>`

```graphql
mutation CreatePost {
  createPost(title: "My New Post", content: "This is my post content.") {
    id
    title
    content
    createdAt
    author {
      name
    }
  }
}
```

### Get current user (requires auth header)
```graphql
query Me {
  me {
    id
    name
    email
    posts {
      title
    }
  }
}
```

## How DataLoader Prevents N+1

Without DataLoader, fetching 5 posts with their authors would fire 6 database queries:

```
1 query  → fetch all posts
5 queries → fetch author for each post (one per post)
= 6 total queries
```

With DataLoader, all author lookups are batched into a single call:

```
1 query → fetch all posts
1 query → fetch ALL authors for all posts in one batch
= 2 total queries
```

DataLoader collects all `load(userId)` calls within the same tick of the event loop, then invokes the batch function once with all unique IDs. This is transparent to the resolver code — each resolver just calls `ctx.userLoader.load(post.authorId)`.

## Architecture Overview

```
src/
├── index.ts              # Express + Apollo Server bootstrap
├── schema.ts             # GraphQL SDL type definitions
├── types.ts              # TypeScript interfaces (User, Post, Comment, Context)
├── context.ts            # JWT extraction, DataLoader creation, context factory
├── datasources/
│   ├── UserAPI.ts        # In-memory user store (Map), seeded with 3 users
│   └── PostAPI.ts        # In-memory post/comment store, seeded with 5 posts
└── resolvers/
    ├── index.ts          # Merges all resolvers
    ├── userResolver.ts   # User queries, auth mutations, User field resolvers
    └── postResolver.ts   # Post/Comment queries, mutations, field resolvers
```

### Request Lifecycle

1. HTTP request arrives at `/graphql`
2. `createContext` runs: extracts JWT, verifies it, builds `currentUser` and `userLoader`
3. Apollo Server parses the GraphQL query
4. Resolvers execute, using `ctx.currentUser` for auth checks and `ctx.userLoader` for batched lookups
5. DataLoader batches all user lookups within the request into one batch call
6. Response is returned

## Authentication

Protected mutations (`createPost`, `deletePost`, `addComment`) and `me` query require a `Bearer` token in the `Authorization` header. Tokens are signed JWTs with a 7-day expiry. The secret is controlled by the `JWT_SECRET` environment variable.

## Seeded Data

The server starts with pre-seeded data:

- **3 users**: Alice Johnson, Bob Smith, Carol White
- **5 posts** covering GraphQL, TypeScript, Apollo Server, DataLoader, and JWT topics
- **10 comments** (2 per post) with cross-user interactions

Login credentials for seeded users:
- `alice@example.com` / `password123`
- `bob@example.com` / `password456`
- `carol@example.com` / `password789`
