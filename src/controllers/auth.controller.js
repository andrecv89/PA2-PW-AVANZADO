const { validationResult } = require('express-validator');
const User = require('../models/user.model');
const { generateToken } = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response');

// POST /api/auth/register
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 409, 'Ya existe un usuario con ese correo.');
    }

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user._id);

    return sendSuccess(res, 201, 'Usuario registrado exitosamente.', {
      user,
      token,
    });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Error al registrar el usuario.');
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.active) {
      return sendError(res, 401, 'Credenciales inválidas.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'Credenciales inválidas.');
    }

    const token = generateToken(user._id);
    user.password = undefined; // no enviar en respuesta

    return sendSuccess(res, 200, 'Inicio de sesión exitoso.', { user, token });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Error al iniciar sesión.');
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return sendSuccess(res, 200, 'Perfil obtenido.', { user });
  } catch (error) {
    return sendError(res, 500, 'Error al obtener perfil.');
  }
};

module.exports = { register, login, getMe };
