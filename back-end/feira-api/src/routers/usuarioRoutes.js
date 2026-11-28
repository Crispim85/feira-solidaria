const express = require('express');
const {
  addUsuarioHandler,
  loginUsuario,
  getMe,
  changePasswordHandler,
  updateUsuarioHandler,
  deleteUsuarioHandler,
  getAllUsuariosHandler,
  getUsuarioByIdHandler,
} = require('../controller/usuarioController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// AUTENTICAÇÃO
router.post('/', addUsuarioHandler);
router.post('/login', loginUsuario);

// PERFIL LOGADO
router.get('/me', authMiddleware, getMe);
router.put('/me/password', authMiddleware, changePasswordHandler);

// USUÁRIOS
router.get('/', authMiddleware, getAllUsuariosHandler);
router.get('/:id', authMiddleware, getUsuarioByIdHandler);
router.put('/:id', authMiddleware, updateUsuarioHandler);
router.delete('/:id', authMiddleware, deleteUsuarioHandler);

module.exports = router;
