// en backend/test-server.js
const mongoose = require('mongoose');
require('dotenv').config();

// 1. Definimos el Schema y el Modelo aquí mismo para evitar cualquier error de importación
const UserSchema = new mongoose.Schema({
    pseudonym: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model('TestUser', UserSchema, 'users'); // El tercer argumento fuerza el nombre de la colección a 'users'

// 2. Función asíncrona para conectar y guardar
const runTest = async () => {
    try {
        console.log('Intentando conectar a MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conexión a MongoDB exitosa.');

        console.log('Limpiando la colección de usuarios...');
        // Usamos deleteMany para limpiar en lugar de drop, es más seguro en algunos contextos
        await User.deleteMany({});
        console.log('Colección de usuarios limpiada.');

        console.log('Intentando guardar un nuevo usuario...');
        const testUser = new User({ pseudonym: 'ProbadorDefinitivo' });
        await testUser.save();
        console.log('✅ ¡Usuario de prueba guardado con éxito!');
        console.log(testUser);

    } catch (error) {
        console.error('❌ ERROR DURANTE LA PRUEBA:', error);
    } finally {
        // 3. Nos aseguramos de cerrar la conexión
        await mongoose.connection.close();
        console.log('Conexión cerrada.');
    }
};

// 4. Ejecutamos la prueba
runTest();