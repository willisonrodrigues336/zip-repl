import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { logger } from "./lib/logger.js";

const DEDE_ID = 3;
const DEDE_USERNAME = "dede336";
const DEDE_PASSWORD = "Lucas336";

export async function seedDedeUser(): Promise<void> {
  const hash = await bcrypt.hash(DEDE_PASSWORD, 10);

  await db.execute(sql`
    INSERT INTO users (id, username, password_hash, is_admin, created_at, updated_at)
    VALUES (
      ${DEDE_ID},
      ${DEDE_USERNAME},
      ${hash},
      true,
      now(),
      now()
    )
    ON CONFLICT (id) DO UPDATE
      SET username   = EXCLUDED.username,
          is_admin   = true,
          updated_at = now()
    WHERE users.username != EXCLUDED.username OR users.is_admin = false
  `);

  await db.execute(sql`
    SELECT setval(
      pg_get_serial_sequence('users', 'id'),
      GREATEST((SELECT MAX(id) FROM users), ${DEDE_ID})
    )
  `);

  logger.info({ userId: DEDE_ID, username: DEDE_USERNAME }, "Dede seed OK");
}
