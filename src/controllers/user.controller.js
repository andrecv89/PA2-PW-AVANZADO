const { validationResult } = require('express-validator');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/users  (solo admin)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ active: true }).select('-__v');
    return sendSuccess(res, 200, 'Usuarios obtenidos.', { total: users.length, users });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener usuarios.');
  }
};

// GET /api/users/:id  (admin o el mismo usuario)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !user.active) {
      return sendError(res, 404, 'Usuario no encontrado.');
    }
    // Solo admin o el propio usuario
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return sendError(res, 403, 'Acceso denegado.');
    }
    return sendSuccess(res, 200, 'Usuario obtenido.', { user });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener el usuario.');
  }
};

// PUT /api/users/:id  (admin)
const updateUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true, runValidators: true }
    );
    if (!user) return sendError(res, 404, 'Usuario no encontrado.');
    return sendSuccess(res, 200, 'Usuario actualizado.', { user });
  } catch (error) {
    return sendError(res, 500, 'Error al actualizar el usuario.');
  }
};

// DELETE /api/users/:id  (admin - soft delete)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    );
    if (!user) return sendError(res, 404, 'Usuario no encontrado.');
    return sendSuccess(res, 200, 'Usuario desactivado correctamente.');
  } catch (error) {
    return sendError(res, 500, 'Error al eliminar el usuario.');
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
