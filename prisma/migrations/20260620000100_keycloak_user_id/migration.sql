-- Replace the ZITADEL subject column with the Keycloak subject column.
-- Guarded so it is a no-op on databases where the User table or column is absent.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'zitadelUserId'
  ) THEN
    ALTER TABLE "User" RENAME COLUMN "zitadelUserId" TO "keycloakUserId";
  END IF;
END $$;

ALTER INDEX IF EXISTS "User_zitadelUserId_key" RENAME TO "User_keycloakUserId_key";
