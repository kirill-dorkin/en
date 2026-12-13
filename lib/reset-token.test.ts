import assert from "node:assert/strict";
import { test } from "node:test";

process.env.SESSION_SECRET = "test-secret";

test("reset token: valid for its user for an hour, dead after a password change", async () => {
  const { createResetToken, isResetTokenValid, resetTokenUserId } =
    await import("./reset-token");
  const user = { id: "u1", passwordHash: "salt:old" };
  const now = 1_000_000;
  const token = createResetToken(user, now);

  assert.equal(resetTokenUserId(token), "u1");
  assert.equal(isResetTokenValid(token, user, now + 59 * 60 * 1000), true);
  assert.equal(isResetTokenValid(token, user, now + 61 * 60 * 1000), false);
  assert.equal(
    isResetTokenValid(token, { ...user, passwordHash: "salt:new" }, now),
    false
  );
  assert.equal(isResetTokenValid(token, { ...user, id: "u2" }, now), false);

  // a later expiry glued onto an old signature must not pass
  const [id, , signature] = token.split(".");
  assert.equal(
    isResetTokenValid(`${id}.${now * 100}.${signature}`, user, now),
    false
  );
  assert.equal(isResetTokenValid("garbage", user, now), false);
});
