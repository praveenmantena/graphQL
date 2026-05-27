import DataLoader from 'dataloader';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  authorId: string;
  postId: string;
  createdAt: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface Context {
  currentUser: User | null;
  userLoader: DataLoader<string, User | null>;
}
