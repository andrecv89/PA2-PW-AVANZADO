const { validationResult } = require('express-validator');
const Course = require('../models/course.model');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/courses
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ active: true })
      .populate('teacher', 'name email')
      .select('-__v');
    return sendSuccess(res, 200, 'Cursos obtenidos.', { total: courses.length, courses });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener los cursos.');
  }
};

// GET /api/courses/:id
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email');
    if (!course || !course.active) {
      return sendError(res, 404, 'Curso no encontrado.');
    }
    return sendSuccess(res, 200, 'Curso obtenido.', { course });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener el curso.');
  }
};

// POST /api/courses  (solo admin)
const createCourse = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { title, description, credits, capacity, teacher } = req.body;
    const course = await Course.create({ title, description, credits, capacity, teacher });
    return sendSuccess(res, 201, 'Curso creado exitosamente.', { course });
  } catch (error) {
    return sendError(res, 500, 'Error al crear el curso.');
  }
};

// PUT /api/courses/:id  (solo admin)
const updateCourse = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { title, description, credits, capacity, teacher } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { title, description, credits, capacity, teacher },
      { new: true, runValidators: true }
    ).populate('teacher', 'name email');

    if (!course) return sendError(res, 404, 'Curso no encontrado.');
    return sendSuccess(res, 200, 'Curso actualizado.', { course });
  } catch (error) {
    return sendError(res, 500, 'Error al actualizar el curso.');
  }
};

// DELETE /api/courses/:id  (solo admin - soft delete)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    );
    if (!course) return sendError(res, 404, 'Curso no encontrado.');
    return sendSuccess(res, 200, 'Curso eliminado correctamente.');
  } catch (error) {
    return sendError(res, 500, 'Error al eliminar el curso.');
  }
};

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };
