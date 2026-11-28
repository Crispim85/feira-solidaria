const prisma = require('../prisma');

const getAllCategorias = async () => {
  return prisma.categoria.findMany({
    orderBy: { nome: 'asc' },
  });
};

const getCategoriaById = async (id) => {
  return prisma.categoria.findUnique({
    where: { id_categoria: Number(id) },
  });
};

const addCategoria = async (nome) => {
  return prisma.categoria.create({
    data: { nome },
  });
};

const updateCategoria = async (id, nome) => {
  return prisma.categoria.update({
    where: { id_categoria: Number(id) },
    data: { nome },
  });
};

const deleteCategoria = async (id) => {
  return prisma.categoria.delete({
    where: { id_categoria: Number(id) },
  });
};

module.exports = {
  getAllCategorias,
  getCategoriaById,
  addCategoria,
  updateCategoria,
  deleteCategoria,
};
