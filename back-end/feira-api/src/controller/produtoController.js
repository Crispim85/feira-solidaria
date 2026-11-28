const {
  listarProdutos,
  buscarProdutoPorId,
  criarProduto,
  atualizarProduto,
  deletarProduto,
} = require('../services/produtoService');

const getAllProdutosHandler = async (req, res, next) => {
  try {
    const produtos = await listarProdutos(req.query);
    return res.status(200).json(produtos);
  } catch (err) {
    return next(err);
  }
};

const getProdutoByIdHandler = async (req, res, next) => {
  try {
    const produto = await buscarProdutoPorId(req.params.id_produto);
    return res.status(200).json(produto);
  } catch (err) {
    return next(err);
  }
};

const addProdutoHandler = async (req, res, next) => {
  try {
    const produto = await criarProduto(req.body, req.userId);
    return res.status(201).json(produto);
  } catch (err) {
    return next(err);
  }
};

const updateProdutoHandler = async (req, res, next) => {
  try {
    const produto = await atualizarProduto(req.params.id_produto, req.body, req.userId);
    return res.status(200).json(produto);
  } catch (err) {
    return next(err);
  }
};

const deleteProdutoHandler = async (req, res, next) => {
  try {
    await deletarProduto(req.params.id_produto, req.userId);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllProdutosHandler,
  getProdutoByIdHandler,
  addProdutoHandler,
  updateProdutoHandler,
  deleteProdutoHandler,
};
