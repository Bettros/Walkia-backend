const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.post('/register', async (req, res) => {
  console.log("Cuerpo de la petición recibida:", req.body);
  try {
    const { pseudonym } = req.body;
    if (!pseudonym) {
      return res.status(400).json({ error: 'El seudónimo es requerido' });
    }
    let user = await User.findOne({ pseudonym: pseudonym.trim() });
    if (user) {
      return res.status(400).json({ error: 'Este seudónimo ya está en uso' });
    }
    const newUser = new User({ pseudonym: pseudonym.trim() });
    await newUser.save();
    res.status(201).json(newUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

module.exports = router;