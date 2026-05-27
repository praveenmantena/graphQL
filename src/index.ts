import 'dotenv/config';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import express from 'express';
import cors from 'cors';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';
import { createContext } from './context';
import { PostAPI } from './datasources/PostAPI';
import { UserAPI } from './datasources/UserAPI';

const app = express();
const server = new ApolloServer({ typeDefs, resolvers });

async function start() {
  // Wait for seed data to be ready before starting the server
  await UserAPI.waitForSeed();
  await PostAPI.seedPosts();

  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    express.json(),
    expressMiddleware(server, { context: createContext })
  );

  app.get('/health', (_, res) => res.json({ status: 'ok' }));

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
    console.log(`Health check available at http://localhost:${PORT}/health`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
