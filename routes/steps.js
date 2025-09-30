// en backend/routes/steps.js
const express = require('express');
const router = express.Router();
const Step = require('../models/Step');

// ... (tu ruta /test si la tienes)

// --- RUTA /record MODIFICADA ---
router.post('/record', async (req, res) => {
    try {
        const { userId, stepCount } = req.body;

        if (!userId || stepCount === undefined) {
            return res.status(400).json({ error: 'userId y stepCount son requeridos.' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stepRecord = await Step.findOneAndUpdate(
            { user: userId, date: today },
            // Ahora también actualizamos la fecha de la última modificación
            { $set: { count: stepCount, lastUpdatedAt: new Date() } },
            { new: true, upsert: true }
        );

        res.status(200).json(stepRecord);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error del servidor' });
    }
});

// --- RUTA /leaderboard/:period MODIFICADA ---
router.get('/leaderboard/:period', async (req, res) => {
    try {
        const { period } = req.params;
        let startDate = new Date();

        // ... (la lógica para determinar startDate no cambia)
        if (period === 'daily') {
            startDate.setHours(0, 0, 0, 0);
        } else if (period === 'weekly') {
            const day = startDate.getDay();
            const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
            startDate = new Date(startDate.setDate(diff));
            startDate.setHours(0, 0, 0, 0);
        } else if (period === 'monthly') {
            startDate = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        } else if (period === 'total') {
            startDate = new Date(0);
        } else {
            return res.status(400).json({ error: 'Período no válido.' });
        }

        const leaderboard = await Step.aggregate([
            { $match: { date: { $gte: startDate } } },
            {
                $group: {
                    _id: '$user',
                    totalSteps: { $sum: '$count' },
                    // Obtenemos la fecha más reciente de la actividad del usuario
                    lastActivity: { $max: '$lastUpdatedAt' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'userData'
                }
            },
            // --- ORDENACIÓN MEJORADA ---
            // 1. Por total de pasos, de mayor a menor (-1)
            // 2. En caso de empate, por fecha de actividad, de más antiguo a más nuevo (1)
            { $sort: { totalSteps: -1, lastActivity: 1 } },
            { $limit: 100 },
            {
                $project: {
                    _id: 0,
                    userId: '$_id',
                    pseudonym: { $arrayElemAt: ['$userData.pseudonym', 0] },
                    totalSteps: 1
                }
            }
        ]);

        res.json(leaderboard);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error del servidor al calcular el leaderboard' });
    }
});

module.exports = router;