import bcrypt from 'bcryptjs';
import { GraphQLError } from 'graphql';
import { Context, User } from '../types';
import { UserAPI } from '../datasources/UserAPI';
import { PostAPI } from '../datasources/PostAPI';
import { signToken } from '../context';

export const userResolver = {
  Query: {
    users: (_: unknown, __: unknown, _ctx: Context): User[] => {
      return UserAPI.findAll();
    },

    user: (_: unknown, { id }: { id: string }, _ctx: Context): User | undefined => {
      return UserAPI.findById(id);
    },

    me: (_: unknown, __: unknown, ctx: Context): User => {
      if (!ctx.currentUser) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return ctx.currentUser;
    },
  },

  Mutation: {
    register: async (
      _: unknown,
      { name, email, password }: { name: string; email: string; password: string },
      _ctx: Context
    ) => {
      if (password.length < 6) {
        throw new GraphQLError('Password must be at least 6 characters', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const user = await UserAPI.create(name, email, password);
      const token = signToken(user.id);
      return { token, user };
    },

    login: async (
      _: unknown,
      { email, password }: { email: string; password: string },
      _ctx: Context
    ) => {
      const user = UserAPI.findByEmail(email);
      if (!user) {
        throw new GraphQLError('Invalid email or password', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new GraphQLError('Invalid email or password', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const token = signToken(user.id);
      return { token, user };
    },
  },

  User: {
    posts: (parent: User, _: unknown, _ctx: Context) => {
      return PostAPI.findByAuthorId(parent.id);
    },
  },
};
