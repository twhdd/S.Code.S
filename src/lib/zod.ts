import { z } from "zod";

// The app's security policy forbids eval, which Zod would otherwise use to speed up parsing.
z.config({ jitless: true });

export { z };
