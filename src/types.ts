export interface Contact {
  id?: string;
  name: string;
  email: string;
  ownerId?: string;
  createdAt?: any; // Firebase Timestamp or Date
}

export interface JSONPlaceholderUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company?: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}
