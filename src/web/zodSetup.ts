// Imported before any schema is built. Zod would otherwise try to compile
// code at run time, which the content security policy blocks and reports.
import { z } from "zod";

z.config({ jitless: true });
