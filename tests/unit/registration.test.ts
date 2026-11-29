import { describe, expect, it } from "vitest";
import { internalEmailFor, registrationSchema } from "@/lib/registration";

describe("username registration", () => {
  it("normalizes usernames so uniqueness is case insensitive", () => {
    expect(registrationSchema.parse({
      username: "  Alice_01 ",
      name: "Alice",
      password: "password123",
      turnstileToken: "dev-token",
    }).username).toBe("alice_01");
  });

  it("rejects usernames outside the supported handle format", () => {
    expect(registrationSchema.safeParse({
      username: "alice smith",
      name: "Alice",
      password: "password123",
      turnstileToken: "dev-token",
    }).success).toBe(false);
  });

  it("generates an internal non-deliverable address without asking for email", () => {
    expect(internalEmailFor("alice_01")).toBe("alice_01@accounts.emergemerge.invalid");
  });
});
