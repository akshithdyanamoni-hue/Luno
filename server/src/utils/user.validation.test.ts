import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  changePasswordSchema,
  deleteAccountSchema,
  updateAvatarSchema,
  updateProfileSchema,
} from "./user.validation.js";

describe("profile update validation", () => {
  it("normalizes usernames and requires at least one profile field", () => {
    const valid = updateProfileSchema.safeParse({ username: "  Player_1 " });
    assert.equal(valid.success, true);

    if (valid.success) {
      assert.equal(valid.data.username, "player_1");
    }

    assert.equal(updateProfileSchema.safeParse({}).success, false);
    assert.equal(
      updateProfileSchema.safeParse({ username: "ab" }).success,
      false,
    );
  });

  it("rejects unknown fields", () => {
    const result = updateProfileSchema.safeParse({
      displayName: "Player",
      isAdmin: true,
    });

    assert.equal(result.success, false);
  });
});

describe("avatar update validation", () => {
  it("accepts HTTP and HTTPS URLs", () => {
    assert.equal(
      updateAvatarSchema.safeParse({
        avatarUrl: "https://images.example.test/avatar.png",
      }).success,
      true,
    );
    assert.equal(
      updateAvatarSchema.safeParse({
        avatarUrl: "http://images.example.test/avatar.png",
      }).success,
      true,
    );
  });

  it("rejects unsafe schemes and unknown fields", () => {
    assert.equal(
      updateAvatarSchema.safeParse({
        avatarUrl: "javascript:alert(1)",
      }).success,
      false,
    );
    assert.equal(
      updateAvatarSchema.safeParse({
        avatarUrl: "https://images.example.test/avatar.png",
        isAdmin: true,
      }).success,
      false,
    );
  });
});

describe("account security validation", () => {
  it("requires a different bcrypt-compatible new password", () => {
    assert.equal(
      changePasswordSchema.safeParse({
        currentPassword: "Current123!",
        newPassword: "NewPassword123!",
      }).success,
      true,
    );
    assert.equal(
      changePasswordSchema.safeParse({
        currentPassword: "SamePassword123!",
        newPassword: "SamePassword123!",
      }).success,
      false,
    );
    assert.equal(
      changePasswordSchema.safeParse({
        currentPassword: "Current123!",
        newPassword: "é".repeat(37),
      }).success,
      false,
    );
  });

  it("requires explicit account deletion confirmation", () => {
    assert.equal(
      deleteAccountSchema.safeParse({
        currentPassword: "Current123!",
        confirmation: "DELETE",
      }).success,
      true,
    );
    assert.equal(
      deleteAccountSchema.safeParse({
        currentPassword: "Current123!",
        confirmation: "delete",
      }).success,
      false,
    );
  });
});
