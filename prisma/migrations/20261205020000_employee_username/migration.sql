-- AlterTable: email becomes optional (employees log in with a username instead)
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;

-- AlterTable: add username, used by employee accounts to log in
ALTER TABLE "User" ADD COLUMN "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
