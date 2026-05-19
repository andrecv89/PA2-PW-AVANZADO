const { Router } = require('express');
const { body } = require('express-validator');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/course.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

const router = Router();

// Rutas públicas (solo lectura, requieren auth de todas formas)
router.get('/', protect, getAllCourses);
router.get('/:id', protect, getCourseById);

// Rutas de escritura: solo admin
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('El título es obligatorio.'),
    body('description').trim().notEmpty().withMessage('La descripción es obligatoria.'),
    body('credits').isInt({ min: 1, max: 10 }).withMessage('Los créditos deben estar entre 1 y 10.'),
    body('capacity').isInt({ min: 1 }).withMessage('La capacidad debe ser al menos 1.'),
    body('teacher').optional().isMongoId().withMessage('ID de docente inválido.'),
  ],
  createCourse
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('El título no puede estar vacío.'),
    body('credits').optional().isInt({ min: 1, max: 10 }).withMessage('Créditos entre 1 y 10.'),
    body('capacity').optional().isInt({ min: 1 }).withMessage('Capacidad mínima de 1.'),
  ],
  updateCourse
);

router.delete('/:id', protect, authorize('admin'), deleteCourse);

module.exports = router;
