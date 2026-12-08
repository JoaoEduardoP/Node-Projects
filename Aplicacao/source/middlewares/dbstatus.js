import mongoose from 'mongoose';
import { debugDb } from '../database/mongodb.js';

export const checkDbConnection = (req, res, next) => {
    console.log('--------------------------------------- \nVerificando Conexão com o Banco de Dados...');
    if (mongoose.connection.readyState !== 1) {
        debugDb('Requisição rejeitada: Banco de Dados indisponível.');
        console.log('---------------------------------------');
        return res.status(503).json({ message: 'Serviço indisponível. Tente novamente mais tarde.' });
    }
    debugDb('Requisição aceita: Banco de Dados disponível.');
    console.log('---------------------------------------');
    next();
};
