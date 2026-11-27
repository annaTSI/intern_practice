import { mountTracker } from "./habits.mjs";
mountTracker(document, { storage: () => window.localStorage });
