import { v4 as uuidv4 } from 'uuid';
import { Post, Comment } from '../types';
import { UserAPI } from './UserAPI';

const posts: Map<string, Post> = new Map();
const comments: Map<string, Comment> = new Map();

// Pre-seed 5 posts with 2 comments each
export async function seedPosts(): Promise<void> {
  await UserAPI.waitForSeed();

  const allUsers = UserAPI.findAll();
  if (allUsers.length < 3) return;

  const [alice, bob, carol] = allUsers;

  const seedPostData = [
    {
      title: 'Getting Started with GraphQL',
      content: 'GraphQL is a query language for APIs and a runtime for fulfilling those queries. It gives clients the power to ask for exactly what they need.',
      authorId: alice.id,
    },
    {
      title: 'Why TypeScript Matters',
      content: 'TypeScript brings static typing to JavaScript, catching bugs at compile time rather than runtime. This leads to more maintainable and robust code.',
      authorId: bob.id,
    },
    {
      title: 'Apollo Server 4 Deep Dive',
      content: 'Apollo Server 4 introduces significant improvements including better performance, a smaller bundle size, and a cleaner API surface.',
      authorId: carol.id,
    },
    {
      title: 'DataLoader and N+1 Problem',
      content: 'The N+1 problem is a common performance issue in GraphQL APIs. DataLoader solves this by batching multiple individual requests into a single batch request.',
      authorId: alice.id,
    },
    {
      title: 'JWT Authentication in Node.js',
      content: 'JSON Web Tokens (JWT) provide a stateless way to handle authentication. They encode user information that can be verified without hitting the database on every request.',
      authorId: bob.id,
    },
  ];

  const seedCommentData: Array<{ text: string; authorId: string }[]> = [
    [
      { text: 'Great introduction! Very clear and concise.', authorId: bob.id },
      { text: 'This helped me understand GraphQL fundamentals.', authorId: carol.id },
    ],
    [
      { text: 'TypeScript has completely changed how I write code.', authorId: alice.id },
      { text: 'Strongly agree! The IntelliSense alone is worth it.', authorId: carol.id },
    ],
    [
      { text: 'Just upgraded to Apollo Server 4 — the performance boost is real.', authorId: alice.id },
      { text: 'The new context API is much cleaner too.', authorId: bob.id },
    ],
    [
      { text: 'DataLoader is a game changer for nested queries.', authorId: carol.id },
      { text: 'I reduced my DB queries by 80% with this approach.', authorId: bob.id },
    ],
    [
      { text: 'Clear explanation of stateless auth. Bookmarked!', authorId: carol.id },
      { text: 'Don\'t forget to store the secret in environment variables!', authorId: alice.id },
    ],
  ];

  seedPostData.forEach((postData, index) => {
    const post: Post = {
      id: uuidv4(),
      title: postData.title,
      content: postData.content,
      authorId: postData.authorId,
      createdAt: new Date(Date.now() - (5 - index) * 24 * 60 * 60 * 1000).toISOString(),
    };
    posts.set(post.id, post);

    const postComments = seedCommentData[index];
    postComments.forEach((commentData) => {
      const comment: Comment = {
        id: uuidv4(),
        text: commentData.text,
        authorId: commentData.authorId,
        postId: post.id,
        createdAt: new Date(Date.now() - (4 - index) * 24 * 60 * 60 * 1000).toISOString(),
      };
      comments.set(comment.id, comment);
    });
  });
}

export function findById(id: string): Post | undefined {
  return posts.get(id);
}

export function findAll(limit?: number, offset?: number): Post[] {
  const allPosts = Array.from(posts.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const start = offset ?? 0;
  const end = limit !== undefined ? start + limit : undefined;
  return allPosts.slice(start, end);
}

export function findByAuthorId(authorId: string): Post[] {
  return Array.from(posts.values()).filter((p) => p.authorId === authorId);
}

export function create(title: string, content: string, authorId: string): Post {
  const post: Post = {
    id: uuidv4(),
    title,
    content,
    authorId,
    createdAt: new Date().toISOString(),
  };
  posts.set(post.id, post);
  return post;
}

export function deletePost(id: string): boolean {
  return posts.delete(id);
}

export function addComment(postId: string, text: string, authorId: string): Comment {
  const post = posts.get(postId);
  if (!post) throw new Error(`Post with id ${postId} not found`);

  const comment: Comment = {
    id: uuidv4(),
    text,
    authorId,
    postId,
    createdAt: new Date().toISOString(),
  };
  comments.set(comment.id, comment);
  return comment;
}

export function getCommentsByPostId(postId: string): Comment[] {
  return Array.from(comments.values()).filter((c) => c.postId === postId);
}

export const PostAPI = {
  findById,
  findAll,
  findByAuthorId,
  create,
  delete: deletePost,
  addComment,
  getCommentsByPostId,
  seedPosts,
};
