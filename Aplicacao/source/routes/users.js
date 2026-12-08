import * as database from '../database/mongodb.js';
import * as user from '../models/users.js';
import express from 'express';

const router = express.Router();

router.get('/', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Usuarios = await user.getUser()
        if(!Usuarios){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há registros cadastrados.');}
        user.debugging("Requisição GET realizada com sucesso.");
        res.status(200).send(Usuarios);
        return;
    }
    catch(err){
        user.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const userId = await user.getUserbyId(req.params.id)
        if(!userId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        user.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(userId);
        return;
    }
    catch(err){
        user.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/courses/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const coursesId = await user.getUserCoursesbyId(req.params.id)
        if(!coursesId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        user.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(coursesId);
        return;
    }
    catch(err){
        user.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.post('/',  async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const { error } = user.validaUser(req.body);

        if(error){
            throw new Error(error);
        }

        const retorno = await user.insertUser(req.body.name, req.body.isGold, req.body.phone);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição POST no banco de dados.');
        }
        user.debugging("Requisição POST realizada com sucesso.\n", retorno);
        res.status(201).send(retorno);
    }
    catch(err){
        user.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.put('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Usuario = await user.getUserbyId(req.params.id);

        if(!Usuario){
            throw new Error('O usuário com o ID informado não foi encontrado.');
        }
        const { error } = user.validaUser(req.body);

        if(error){
            throw new Error(error.message);
        }

        const retorno = await user.updateUser(req.params.id, req.body.name, req.body.isGold, req.body.phone);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição PUT no banco de dados.');
        }
        user.debugging("Requisição PUT realizada com sucesso.\n", retorno);
        res.status(200).send(retorno);
    }
    catch(err){
        user.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.delete('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Usuario = await user.getUserbyId(req.params.id);

        if(!Usuario){
            throw new Error('O usuário com o ID informado não foi encontrado.');
        }
        const { error } = user.validaUser(req.body);

        if(error){
            throw new Error(error.message);
        }

        const retorno = await user.deleteUser(req.params.id);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição DELETE no banco de dados.');
        }
        user.debugging("Requisição DELETE realizada com sucesso.\n");
        res.status(200).send(retorno);
    }
    catch(err){
        user.debugging(err.message);
        res.status(400).send(err.message);
    }
});

export default router;