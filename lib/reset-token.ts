import { createHmac, timingSafeEqual } from "crypto";

const HOUR = 60 * 60 * 1000;

// The password hash is part of what gets signed, so a link stops working
// the moment the password changes: it is single-use without a database table.
const sign = (userId: string, expires: string, passwordHash: string) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");

  return createHmac("sha256", secret)
    .update(`reset:${userId}:${expires}:${passwordHash}`)
    .digest("hex");
};

export const createResetToken = (
  user: { id: string; passwordHash: string },
  now = Date.now()
) => {
  const expires = String(now + HOUR);

  return `${user.id}.${expires}.${sign(user.id, expires, user.passwordHash)}`;
};

// Who the token is for; whether it is genuine is checked separately, once
// that user's current password hash is known.
export const resetTokenUserId = (token: string) => token.split(".")[0];

export const isResetTokenValid = (
  token: string,
  user: { id: string; passwordHash: string },
  now = Date.now()
) => {
  const [userId, expires, signature] = token.split(".");
  if (userId !== user.id || !expires || !signature) return false;
  if (!(Number(expires) > now)) return false;

  const expected = sign(userId, expires, user.passwordHash);

  return (
    signature.length === expected.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  );
};
