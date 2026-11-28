const {
  listarCategorias,
  buscarCategoriaPorId,
  criarCategoria,
  atualizarCategoria,
  deletarCategoria,
} = require('../services/categoriaService');

const getAllCategoriasHandler = async (req, res, next) => {
  try {
    const categorias = await listarCategorias();
    return res.status(200).json(categorias);
  } catch (err) {
    return next(err);
  }
};

const getCategoriaByIdHandler = async (req, res, next) => {
  try {
    const categoria = await buscarCategoriaPorId(req.params.id_categoria);
    return res.status(200).json(categoria);
  } catch (err) {
    return next(err);
  }
};

const addCategoriaHandler = async (req, res, next) => {
  try {
    const categoria = await criarCategoria(req.body?.nome);
    return res.status(201).json(categoria);
  } catch (err) {
    return next(err);
  }
};

const updateCategoriaHandler = async (req, res, next) => {
  try {
    const categoria = await atualizarCategoria(req.params.id_categoria, req.body?.nome);
    return res.status(200).json(categoria);
  } catch (err) {
    return next(err);
  }
};

const deleteCategoriaHandler = async (req, res, next) => {
  try {
    await deletarCategoria(req.params.id_categoria);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllCategoriasHandler,
  getCategoriaByIdHandler,
  addCategoriaHandler,
  updateCategoriaHandler,
  deleteCategoriaHandler,
};
