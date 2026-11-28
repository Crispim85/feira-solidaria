-- CreateEnum
CREATE TYPE "public"."StatusProduto" AS ENUM ('DISPONIVEL', 'RESERVADO', 'INDISPONIVEL');

-- CreateEnum
CREATE TYPE "public"."StatusDoacao" AS ENUM ('PENDENTE', 'CONCLUIDA', 'CANCELADA');

-- CreateTable
CREATE TABLE "public"."Usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "telefone" TEXT,
    "cidade" TEXT,
    "bairro" TEXT,
    "avatarUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "public"."Categoria" (
    "id_categoria" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id_categoria")
);

-- CreateTable
CREATE TABLE "public"."Produto" (
    "id_produto" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "condicao" TEXT,
    "imagemUrl" TEXT,
    "status" "public"."StatusProduto" NOT NULL DEFAULT 'DISPONIVEL',
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "cidade" TEXT,
    "bairro" TEXT,
    "endereco" TEXT,
    "doadorId" INTEGER NOT NULL,
    "categoriaId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Produto_pkey" PRIMARY KEY ("id_produto")
);

-- CreateTable
CREATE TABLE "public"."Doacao" (
    "id_doacao" SERIAL NOT NULL,
    "status" "public"."StatusDoacao" NOT NULL DEFAULT 'PENDENTE',
    "quantidade" INTEGER NOT NULL DEFAULT 1,
    "observacao" TEXT,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "concluidaEm" TIMESTAMP(3),
    "produtoId" INTEGER NOT NULL,
    "doadorId" INTEGER NOT NULL,
    "receptorId" INTEGER,

    CONSTRAINT "Doacao_pkey" PRIMARY KEY ("id_doacao")
);

-- CreateTable
CREATE TABLE "public"."Mensagem" (
    "id_mensagem" SERIAL NOT NULL,
    "conteudo" TEXT NOT NULL,
    "enviadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "autorId" INTEGER NOT NULL,
    "doacaoId" INTEGER NOT NULL,

    CONSTRAINT "Mensagem_pkey" PRIMARY KEY ("id_mensagem")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "public"."Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nome_key" ON "public"."Categoria"("nome");

-- CreateIndex
CREATE INDEX "Produto_status_categoriaId_cidade_idx" ON "public"."Produto"("status", "categoriaId", "cidade");

-- CreateIndex
CREATE UNIQUE INDEX "uniq_doacao_aberta" ON "public"."Doacao"("produtoId", "doadorId", "status");

-- AddForeignKey
ALTER TABLE "public"."Produto" ADD CONSTRAINT "Produto_doadorId_fkey" FOREIGN KEY ("doadorId") REFERENCES "public"."Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Produto" ADD CONSTRAINT "Produto_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "public"."Categoria"("id_categoria") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Doacao" ADD CONSTRAINT "Doacao_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "public"."Produto"("id_produto") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Doacao" ADD CONSTRAINT "Doacao_doadorId_fkey" FOREIGN KEY ("doadorId") REFERENCES "public"."Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Doacao" ADD CONSTRAINT "Doacao_receptorId_fkey" FOREIGN KEY ("receptorId") REFERENCES "public"."Usuario"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Mensagem" ADD CONSTRAINT "Mensagem_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "public"."Usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Mensagem" ADD CONSTRAINT "Mensagem_doacaoId_fkey" FOREIGN KEY ("doacaoId") REFERENCES "public"."Doacao"("id_doacao") ON DELETE RESTRICT ON UPDATE CASCADE;
