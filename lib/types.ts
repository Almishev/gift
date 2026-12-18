export type Wish = {
  id: string;
  gift: string;
  reason: string;
  createdAt: string;
};

export type LedgerUser = {
  id: string;
  username: string;
  email: string | null;
  role: "user" | "admin";
  hasPassword: boolean;
  hasGoogle: boolean;
  createdAt: string;
  gifts: Wish[];
};
