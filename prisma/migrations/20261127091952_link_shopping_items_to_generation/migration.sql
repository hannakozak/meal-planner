-- AlterTable
ALTER TABLE "ShoppingListItem" ADD COLUMN     "generationId" UUID;

-- AddForeignKey
ALTER TABLE "ShoppingListItem" ADD CONSTRAINT "ShoppingListItem_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "ShoppingListGeneration"("id") ON DELETE CASCADE ON UPDATE CASCADE;
