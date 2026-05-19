const { Router } = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('El nombre es obligatorio.'),
    body('email').isEmail().withMessage('Correo inválido.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres.'),
    body('role')
      .optional()
      .isIn(['admin', 'docente', 'estudiante'])
      .withMessage('Rol inválido.'),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Correo inválido.').normalizeEmail(),
    body('password').notEmpty().withMessage('La contraseña es obligatoria.'),
  ],
  login
);

router.get('/me', protect, getMe);

module.exports = router;
