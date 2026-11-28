const express = require('express');
const router = express.Router();
const {
  getAllDoacoesHandler,
  getDoacaoByIdHandler,
  addDoacaoHandler,
  updateDoacaoHandler,
  deleteDoacaoHandler,
} = require('../controller/doacaoController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', getAllDoacoesHandler);
router.get('/:id_doacao', getDoacaoByIdHandler);
router.post('/', addDoacaoHandler);
router.put('/:id_doacao', updateDoacaoHandler);
router.delete('/:id_doacao', deleteDoacaoHandler);

module.exports = router;
