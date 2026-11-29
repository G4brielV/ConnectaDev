export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

if (typeof __DEV__ !== "undefined" && __DEV__) {
  console.log(`[ConnectaDev] API_URL: ${API_URL}`);
}
