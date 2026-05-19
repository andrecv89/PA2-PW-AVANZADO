const { validationResult } = require('express-validator');
const Enrollment = require('../models/enrollment.model');
const Course = require('../models/course.model');
const { sendSuccess, sendError } = require('../utils/response');

// POST /api/enrollments  (estudiante se inscribe)
const createEnrollment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { courseId } = req.body;
    const studentId = req.user._id;

    // Verificar que el curso exista y esté activo
    const course = await Course.findById(courseId);
    if (!course || !course.active) {
      return sendError(res, 404, 'Curso no encontrado o inactivo.');
    }

    // Verificar capacidad
    const enrollmentCount = await Enrollment.countDocuments({ course: courseId, status: 'activo' });
    if (enrollmentCount >= course.capacity) {
      return sendError(res, 409, 'El curso ha alcanzado su capacidad máxima.');
    }

    // Crear inscripción (el índice único previene duplicados)
    const enrollment = await Enrollment.create({ student: studentId, course: courseId });
    await enrollment.populate([
      { path: 'student', select: 'name email' },
      { path: 'course', select: 'title credits' },
    ]);

    return sendSuccess(res, 201, 'Inscripción registrada exitosamente.', { enrollment });
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 409, 'Ya estás inscrito en este curso.');
    }
    return sendError(res, 500, 'Error al registrar la inscripción.');
  }
};

// GET /api/enrollments  (admin ve todas, estudiante ve las suyas)
const getEnrollments = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { student: req.user._id };

    const enrollments = await Enrollment.find(filter)
      .populate('student', 'name email')
      .populate('course', 'title credits teacher')
      .select('-__v');

    return sendSuccess(res, 200, 'Inscripciones obtenidas.', {
      total: enrollments.length,
      enrollments,
    });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener inscripciones.');
  }
};

// GET /api/enrollments/:id
const getEnrollmentById = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate('student', 'name email')
      .populate('course', 'title credits');

    if (!enrollment) return sendError(res, 404, 'Inscripción no encontrada.');

    // Solo admin o el propio estudiante
    if (
      req.user.role !== 'admin' &&
      enrollment.student._id.toString() !== req.user._id.toString()
    ) {
      return sendError(res, 403, 'Acceso denegado.');
    }

    return sendSuccess(res, 200, 'Inscripción obtenida.', { enrollment });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener la inscripción.');
  }
};

// PATCH /api/enrollments/:id/status  (admin puede cambiar estado)
const updateEnrollmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['activo', 'retirado', 'completado'];

    if (!validStatuses.includes(status)) {
      return sendError(res, 400, `Estado inválido. Use: ${validStatuses.join(', ')}.`);
    }

    const enrollment = await Enrollment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('student course');

    if (!enrollment) return sendError(res, 404, 'Inscripción no encontrada.');
    return sendSuccess(res, 200, 'Estado de inscripción actualizado.', { enrollment });
  } catch (error) {
    return sendError(res, 500, 'Error al actualizar la inscripción.');
  }
};

module.exports = { createEnrollment, getEnrollments, getEnrollmentById, updateEnrollmentStatus };
