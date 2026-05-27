import { userResolver } from './userResolver';
import { postResolver } from './postResolver';

// Merge resolvers from all resolver modules
export const resolvers = {
  Query: {
    ...userResolver.Query,
    ...postResolver.Query,
  },
  Mutation: {
    ...userResolver.Mutation,
    ...postResolver.Mutation,
  },
  User: userResolver.User,
  Post: postResolver.Post,
  Comment: postResolver.Comment,
};
