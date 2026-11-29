import type { User } from "@/entities/session/model/types";
import { keyValueStorage } from "./keyValueStorage";

const USER_KEY = "connectadev_user";

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    (user.name === undefined || typeof user.name === "string") &&
    (user.image === undefined || user.image === null || typeof user.image === "string")
  );
}

export const userStorage = {
  getUser: async (): Promise<User | null> => {
    const storedValue = await keyValueStorage.getItem(USER_KEY);
    if (!storedValue) return null;

    try {
      const parsedValue: unknown = JSON.parse(storedValue);
      return isUser(parsedValue) ? parsedValue : null;
    } catch {
      return null;
    }
  },
  setUser: (user: User): Promise<void> =>
    keyValueStorage.setItem(USER_KEY, JSON.stringify(user)),
  clearUser: (): Promise<void> => keyValueStorage.deleteItem(USER_KEY),
};
