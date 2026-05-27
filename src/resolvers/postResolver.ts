import { GraphQLError } from 'graphql';
import { Context, Post, Comment } from '../types';
import { PostAPI } from '../datasources/PostAPI';

export const postResolver = {
  Query: {
    posts: (
      _: unknown,
      { limit, offset }: { limit?: number; offset?: number },
      _ctx: Context
    ): Post[] => {
      return PostAPI.findAll(limit, offset);
    },

    post: (_: unknown, { id }: { id: string }, _ctx: Context): Post | undefined => {
      return PostAPI.findById(id);
    },
  },

  Mutation: {
    createPost: (
      _: unknown,
      { title, content }: { title: string; content: string },
      ctx: Context
    ): Post => {
      if (!ctx.currentUser) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return PostAPI.create(title, content, ctx.currentUser.id);
    },

    deletePost: (
      _: unknown,
      { id }: { id: string },
      ctx: Context
    ): boolean => {
      if (!ctx.currentUser) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const post = PostAPI.findById(id);
      if (!post) {
        throw new GraphQLError(`Post with id ${id} not found`, {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      if (post.authorId !== ctx.currentUser.id) {
        throw new GraphQLError('Not authorized to delete this post', {
          extensions: { code: 'FORBIDDEN' },
        });
      }
      return PostAPI.delete(id);
    },

    addComment: (
      _: unknown,
      { postId, text }: { postId: string; text: string },
      ctx: Context
    ): Comment => {
      if (!ctx.currentUser) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return PostAPI.addComment(postId, text, ctx.currentUser.id);
    },
  },

  Post: {
    // Uses DataLoader to batch user lookups and prevent N+1
    author: async (parent: Post, _: unknown, ctx: Context) => {
      const user = await ctx.userLoader.load(parent.authorId);
      if (!user) {
        throw new GraphQLError(`Author not found for post ${parent.id}`, {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      return user;
    },

    comments: (parent: Post, _: unknown, _ctx: Context): Comment[] => {
      return PostAPI.getCommentsByPostId(parent.id);
    },
  },

  Comment: {
    // Uses DataLoader to batch user lookups and prevent N+1
    author: async (parent: Comment, _: unknown, ctx: Context) => {
      const user = await ctx.userLoader.load(parent.authorId);
      if (!user) {
        throw new GraphQLError(`Author not found for comment ${parent.id}`, {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      return user;
    },
  },
};
