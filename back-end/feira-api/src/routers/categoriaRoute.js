const express = require('express');
const router = express.Router();
const {
  getAllCategoriasHandler,
  getCategoriaByIdHandler,
  addCategoriaHandler,
  updateCategoriaHandler,
  deleteCategoriaHandler,
} = require('../controller/categoriaController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', getAllCategoriasHandler);
router.get('/:id_categoria', getCategoriaByIdHandler);
router.post('/', authMiddleware, addCategoriaHandler);
router.put('/:id_categoria', authMiddleware, updateCategoriaHandler);
router.delete('/:id_categoria', authMiddleware, deleteCategoriaHandler);

module.exports = router;
