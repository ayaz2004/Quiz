-- A real name, required when signing up from now on. Accounts made before
-- this keep no name and are shown by their email name, as before.
ALTER TABLE "User" ADD COLUMN "first_name" VARCHAR(50),
ADD COLUMN "last_name" VARCHAR(50);
