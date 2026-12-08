import * as database from '../database/mongodb.js';
import * as categories from '../models/categories.js';
import express from 'express';

const router = express.Router();


router.get('/', async (req, res) => {
    try{
        if(!database.isConnected()){ 
            throw new Error('Sem conexão com o banco de dados');
        }
        const Cursos = await categories.getCategory()
        if(!Cursos){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há registros cadastrados.');}
            categories.debugging("Requisição GET realizada com sucesso.");
        res.status(200).send(Cursos);
        return;
    }
    catch(err){
        categories.debugging(err.message);
        res.status(404).send(err.message);
    }
    res.send(categories);    
});

router.get('/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const categoryId = await categories.getCategorybyId(req.params.id)
        if(!categoryId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        categories.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(categoryId);
        return;
    }
    catch(err){
        categories.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/courses/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const categoryId = await categories.getCoursesByCategoryId(req.params.id)
        if(!categoryId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        categories.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(categoryId);
        return;
    }
    catch(err){
        categories.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/courses/:id/:idcourse', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const categoryId = await categories.getCourseIdByCategoryId(req.params.id, req.params.idcourse)
        if(!categoryId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        categories.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(categoryId);
        return;
    }
    catch(err){
        categories.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.post('/',  async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const { error } = categories.validaCategory(req.body);

        if(error){
            throw new Error(error);
        }

        const retorno = await categories.insertCategory(req.body.name, [req.body.curso]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição POST no banco de dados.');
        }
        categories.debugging("Requisição POST realizada com sucesso.\n");
        res.status(201).send(retorno);
    }
    catch(err){
        categories.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.post('/courses/:id',  async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const Curso = await categories.getCategorybyId(req.params.id);

        if(!Curso){
            throw new Error('A categoria com o ID informado não foi encontrado.');
        }
        
        const retorno = await categories.insertCoursesFromCategory(req.params.id, [req.body.curso]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição POST no banco de dados.');
        }
        categories.debugging("Requisição POST realizada com sucesso.\n");
        res.status(201).send(retorno);
    }
    catch(err){
        categories.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.put('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const { error } = categories.validaCategory(req.body);

        if(error){
            throw new Error(error);
        }
        const Curso = await categories.getCategorybyId(req.params.id);

        if(!Curso){
            throw new Error('A categoria com o ID informado não foi encontrado.');
        }

        const retorno = await categories.updateCategory(req.params.id, req.body.name);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição PUT no banco de dados.');
        }
        categories.debugging("Requisição PUT realizada com sucesso.\n");
        res.status(200).send(retorno);
    }
    catch(err){
        categories.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.delete('/courses/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Curso = await categories.getCategorybyId(req.params.id);

        if(!Curso){
            throw new Error('A categoria com o ID informado não foi encontrado.');
        }

        const retorno = await categories.removeCoursesFromCategory(req.params.id, [req.body.curso]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição DELETE no banco de dados.');
        }
        categories.debugging("Requisição DELETE realizada com sucesso.");
        res.status(200).send(retorno);
    }
    catch(err){
        categories.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.delete('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Curso = await categories.getCategorybyId(req.params.id);

        if(!Curso){
            throw new Error('A categoria com o ID informado não foi encontrado.');
        }
        const { error } = categories.validaCategory(req.body);

        if(error){
            throw new Error(error.message);
        }

        const retorno = await categories.deleteCategory(req.params.id);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição DELETE no banco de dados.');
        }
        categories.debugging("Requisição DELETE realizada com sucesso.\n");
        res.status(200).send(retorno);
    }
    catch(err){
        categories.debugging(err.message);
        res.status(400).send(err.message);
    }
});

export default router;