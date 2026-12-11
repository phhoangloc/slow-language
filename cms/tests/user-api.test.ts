import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { createUser, listUsers, updateUser } from "@/lib/api/users";
import { userFormError } from "@/lib/users/messages";

const BASE = "http://api.test";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("admin user API functions (FR-46 … FR-49)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("listUsers gets /api/v1/admin/users with credentials", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: [
          { id: 1, username: "lanpham", email: "lan@example.com", active: true, isBanned: false },
        ],
      }),
    );

    const rows = await listUsers();

    expect(rows).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/admin/users`,
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("createUser posts the body to /api/v1/admin/users", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(201, {
        success: true,
        data: { id: 2, username: "newuser1", email: "new@example.com", active: true },
      }),
    );

    await createUser({ username: "newuser1", email: "new@example.com", password: "correct horse" });

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/admin/users`,
      expect.objectContaining({ method: "POST" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({
      username: "newuser1",
      email: "new@example.com",
      password: "correct horse",
    });
  });

  it("updateUser patches /api/v1/admin/users/:id with only the changed fields (ban)", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: {
          id: 2,
          username: "newuser1",
          email: "new@example.com",
          active: true,
          isBanned: true,
        },
      }),
    );

    const user = await updateUser(2, { isBanned: true });

    expect(user.isBanned).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/api/v1/admin/users/2`,
      expect.objectContaining({ method: "PATCH", credentials: "include" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(init.body as string)).toEqual({ isBanned: true });
  });
});

describe("userFormError", () => {
  it("puts USERNAME_TAKEN and EMAIL_TAKEN on their field", () => {
    expect(userFormError(new ApiError(409, "USERNAME_TAKEN", "x"))).toEqual({
      field: "username",
      message: "This username is already taken.",
    });
    expect(userFormError(new ApiError(409, "EMAIL_TAKEN", "x")).field).toBe("email");
  });

  it("maps NOT_FOUND, BAD_REQUEST and UNAUTHORIZED to plain messages", () => {
    expect(userFormError(new ApiError(404, "NOT_FOUND", "x")).message).toBe(
      "This user no longer exists.",
    );
    expect(userFormError(new ApiError(400, "BAD_REQUEST", "x")).message).toBe(
      "Check the fields and try again.",
    );
    expect(userFormError(new ApiError(401, "UNAUTHORIZED", "x")).message).toBe(
      "Your session has ended. Sign in again.",
    );
  });

  it("never shows raw backend text for other errors", () => {
    expect(userFormError(new ApiError(500, "INTERNAL_ERROR", "stack: secret")).message).toBe(
      "Could not save the user. Try again.",
    );
    expect(userFormError(new Error("boom")).message).toBe("Could not save the user. Try again.");
  });
});
