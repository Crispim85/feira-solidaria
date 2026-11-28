-- DropForeignKey
ALTER TABLE "public"."Mensagem" DROP CONSTRAINT "Mensagem_doacaoId_fkey";

-- DropIndex
DROP INDEX "public"."uniq_doacao_aberta";

-- CreateIndex
CREATE INDEX "Produto_doadorId_idx" ON "public"."Produto"("doadorId");

-- CreateIndex
CREATE INDEX "Produto_categoriaId_idx" ON "public"."Produto"("categoriaId");

-- CreateIndex
CREATE INDEX "Doacao_produtoId_status_idx" ON "public"."Doacao"("produtoId", "status");

-- CreateIndex
CREATE INDEX "Doacao_doadorId_status_idx" ON "public"."Doacao"("doadorId", "status");

-- CreateIndex
CREATE INDEX "Doacao_receptorId_status_idx" ON "public"."Doacao"("receptorId", "status");

-- CreateIndex
CREATE INDEX "Mensagem_doacaoId_enviadoEm_idx" ON "public"."Mensagem"("doacaoId", "enviadoEm");

-- CreateIndex
CREATE INDEX "Mensagem_autorId_idx" ON "public"."Mensagem"("autorId");

-- AddForeignKey
ALTER TABLE "public"."Mensagem" ADD CONSTRAINT "Mensagem_doacaoId_fkey" FOREIGN KEY ("doacaoId") REFERENCES "public"."Doacao"("id_doacao") ON DELETE CASCADE ON UPDATE CASCADE;
