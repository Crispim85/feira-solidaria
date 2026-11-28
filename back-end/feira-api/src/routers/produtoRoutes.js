const express = require('express');
const router = express.Router();
const {
  getAllProdutosHandler,
  getProdutoByIdHandler,
  addProdutoHandler,
  updateProdutoHandler,
  deleteProdutoHandler,
} = require('../controller/produtoController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', getAllProdutosHandler);
router.get('/:id_produto', getProdutoByIdHandler);
router.post('/', authMiddleware, addProdutoHandler);
router.put('/:id_produto', authMiddleware, updateProdutoHandler);
router.delete('/:id_produto', authMiddleware, deleteProdutoHandler);

module.exports = router;
