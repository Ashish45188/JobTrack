import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Application, { APPLICATION_STATUSES } from "../models/Application.js";
import User from "../models/User.js";

test("user email is normalized before persistence", async () => {
  const user = new User({
    name: "Job Seeker",
    email: "  PERSON@EXAMPLE.COM ",
    passwordHash: "hashed-password",
  });

  await user.validate();

  assert.equal(user.email, "person@example.com");
});

test("application schema accepts supported statuses and rejects others", async () => {
  const userId = new mongoose.Types.ObjectId();

  for (const status of APPLICATION_STATUSES) {
    const application = new Application({
      userId,
      company: "Example Company",
      position: "Engineer",
      status,
    });

    await application.validate();
  }

  const invalidApplication = new Application({
    userId,
    company: "Example Company",
    position: "Engineer",
    status: "In progress",
  });

  await assert.rejects(
    invalidApplication.validate(),
    (error) => Boolean(error.errors.status),
  );
});
