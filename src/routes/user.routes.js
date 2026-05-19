const { Router } = require('express');
const { body } = require('express-validator');
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

const router = Router();

// Todas las rutas requieren autenticación
router.use(protect);

router.get('/', authorize('admin'), getAllUsers);
router.get('/:id', getUserById);

router.put(
  '/:id',
  authorize('admin'),
  [
    body('name').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío.'),
    body('email').optional().isEmail().withMessage('Correo inválido.'),
    body('role').optional().isIn(['admin', 'docente', 'estudiante']).withMessage('Rol inválido.'),
  ],
  updateUser
);

router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
