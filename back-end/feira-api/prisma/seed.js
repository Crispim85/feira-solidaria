const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const CATEGORIAS_INICIAIS = [
  'Roupas e Calçados',
  'Móveis',
  'Eletrônicos',
  'Livros e Materiais',
  'Alimentos',
  'Brinquedos',
  'Utensílios Domésticos',
  'Outros',
];

async function main() {
  for (const nome of CATEGORIAS_INICIAIS) {
    await prisma.categoria.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
  }
  console.log(`Seed concluído: ${CATEGORIAS_INICIAIS.length} categorias verificadas.`);
}

main()
  .catch((err) => {
    console.error('Erro ao executar seed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
