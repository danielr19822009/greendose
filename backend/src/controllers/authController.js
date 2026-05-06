const User = require('../models/User');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
  try {
    const { cedula } = req.body;

    if (!cedula) {
      return res.status(400).json({ error: 'Cedula is required' });
    }

    const user = await User.findByCedula(cedula);

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please register first.' });
    }

    const token = jwt.sign(
      { id: user.id, cedula: user.cedula, role: user.role },
      process.env.JWT_SECRET || 'dosis_personal_secret_key_2026',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        cedula: user.cedula,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const register = async (req, res) => {
  try {
    const { cedula, name, email, phone, address, role = 'client' } = req.body;

    if (!cedula || !name || !phone || !address) {
      return res.status(400).json({ error: 'Cedula, name, phone, and address are required' });
    }

    const existingUser = await User.findByCedula(cedula);
    if (existingUser) {
      return res.status(409).json({ error: 'User with this cedula already exists' });
    }

    const userId = await User.create({ cedula, name, email, phone, address, role });

    const token = jwt.sign(
      { id: userId, cedula, role },
      process.env.JWT_SECRET || 'dosis_personal_secret_key_2026',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: userId, cedula, name, email, phone, address, role }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { login, register, getProfile };
