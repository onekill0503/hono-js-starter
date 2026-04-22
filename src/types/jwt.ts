export type JwtPayload = {
  [key: string]: unknown;
  userId: string;
  email: string;
  exp?: number;
  iat?: number;
};

export type JwtPayloadInput = Pick<JwtPayload, 'userId' | 'email'>;
