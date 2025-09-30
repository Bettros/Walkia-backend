const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Importar las rutas
const userRoutes = require('./routes/users');
const stepRoutes = require('./routes/steps');

// Crear la aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Usar las rutas
app.use('/api/users', userRoutes);
app.use('/api/steps', stepRoutes);

// Conectar a MongoDB y sincronizar índices
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB');

    // --- BLOQUE AÑADIDO PARA FORZAR LA SINCRONIZACIÓN ---
    console.log('Forzando la sincronización de índices para el modelo User...');
    // Importamos el modelo aquí para usarlo
    const User = require('./models/User');
    // Este comando le dice a Mongoose que ajuste los índices en la DB
    // para que coincidan con los del schema actual.
    return User.syncIndexes();
    // ----------------------------------------------------

  })
  .then(() => {
      console.log('✅ Índices de User sincronizados correctamente.');
  })
  .catch((error) => {
    // Captura errores tanto de la conexión como de la sincronización
    console.log('❌ Error durante la conexión o sincronización:', error);
  });

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📱 Visita: http://localhost:${PORT}`);
});