export type User = {
  /** Firebase Auth's id; names the document that holds the person's data. */
  id: string;
  name: string;
  /** Lowercase. */
  email: string;
};
