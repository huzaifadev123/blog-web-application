import test from "node:test";
import assert from "node:assert/strict";
import { updateProfile } from "../controllers/auth.controller.js";
import { isValidProfileImage } from "../validations/profile.validation.js";

const pngImage = `data:image/png;base64,${Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]).toString("base64")}`;

test("profile image validation accepts supported image signatures", () => {
  assert.equal(isValidProfileImage(pngImage), true);
  assert.equal(
    isValidProfileImage(
      `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff]).toString("base64")}`,
    ),
    true,
  );
  assert.equal(
    isValidProfileImage(
      `data:image/webp;base64,${Buffer.from("RIFFxxxxWEBP").toString("base64")}`,
    ),
    true,
  );
});

test("profile image validation rejects unsupported, mismatched, and oversized data", () => {
  assert.equal(isValidProfileImage("data:image/svg+xml;base64,PHN2Zz4="), false);
  assert.equal(
    isValidProfileImage(
      `data:image/jpeg;base64,${Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString("base64")}`,
    ),
    false,
  );
  assert.equal(
    isValidProfileImage(
      `data:image/png;base64,${Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        Buffer.alloc(1_048_569),
      ]).toString("base64")}`,
    ),
    false,
  );
});

test("profile updates save editable fields without changing protected fields", async () => {
  let saveCount = 0;
  const user = {
    _id: "user-1",
    fullName: "Original Name",
    email: "reader@example.com",
    role: "customer",
    phone: "",
    dob: null,
    profileImage: pngImage,
    save: async () => {
      saveCount += 1;
    },
  };
  let response;
  let nextError;

  await updateProfile(
    {
      user,
      body: {
        fullName: " Updated Name ",
        phone: " 555-0100 ",
        dob: null,
        email: "attacker@example.com",
        role: "owner",
      },
    },
    { json: (payload) => (response = payload) },
    (error) => (nextError = error),
  );

  assert.equal(nextError, undefined);
  assert.equal(saveCount, 1);
  assert.equal(user.fullName, "Updated Name");
  assert.equal(user.phone, "555-0100");
  assert.equal(user.email, "reader@example.com");
  assert.equal(user.role, "customer");
  assert.equal(response.data.user.fullName, "Updated Name");
});

test("profile updates reject invalid profile images without saving", async () => {
  let saveCount = 0;
  let nextError;
  const user = {
    fullName: "Reader",
    save: async () => {
      saveCount += 1;
    },
  };

  await updateProfile(
    { user, body: { profileImage: "data:image/svg+xml;base64,PHN2Zz4=" } },
    { json: () => {} },
    (error) => (nextError = error),
  );

  assert.equal(nextError?.statusCode, 400);
  assert.equal(saveCount, 0);
});
