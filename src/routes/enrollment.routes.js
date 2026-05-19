const { Router } = require('express');
const { body } = require('express-validator');
const {
  createEnrollment,
  getEnrollments,
  getEnrollmentById,
  updateEnrollmentStatus,
} = require('../controllers/enrollment.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'estudiante'), getEnrollments);
router.get('/:id', authorize('admin', 'estudiante'), getEnrollmentById);

router.post(
  '/',
  authorize('estudiante'),
  [body('courseId').isMongoId().withMessage('ID de curso inválido.')],
  createEnrollment
);

router.patch(
  '/:id/status',
  authorize('admin'),
  [body('status').notEmpty().withMessage('El estado es obligatorio.')],
  updateEnrollmentStatus
);

module.exports = router;
