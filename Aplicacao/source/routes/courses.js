import * as database from '../database/mongodb.js';
import * as courses from '../models/courses.js';
import express from 'express';

const router = express.Router();


router.get('/', async (req, res) => {
    try{
        if(!database.isConnected()){ 
            throw new Error('Sem conexão com o banco de dados');
        }
        const Cursos = await courses.getCourse()
        if(!Cursos){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há registros cadastrados.');}
            courses.debugging("Requisição GET realizada com sucesso.");
        res.status(200).send(Cursos);
        return;
    }
    catch(err){
        courses.debugging(err.message);
        res.status(404).send(err.message);
    }
    res.send(courses);    
});

router.get('/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const courseId = await courses.getCoursebyId(req.params.id)
        if(!courseId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        courses.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(courseId);
        return;
    }
    catch(err){
        courses.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/users/:id', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const courseId = await courses.getUsersByCourseId(req.params.id)
        if(!courseId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        courses.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(courseId);
        return;
    }
    catch(err){
        courses.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.get('/users/:id/:iduser', async (req, res) => {
    try {
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const courseId = await courses.getUserIdByCourseId(req.params.id, req.params.iduser)
        if(!courseId){
            throw new Error('Não foi possível fazer a requisição GET no banco de dados ou não há este registro cadastrado.');}
        courses.debugging("Requisição GET realizada com sucesso.");   
        res.status(200).send(courseId);
        return;
    }
    catch(err){
        courses.debugging(err.message);
        res.status(404).send(err.message);
    }
});

router.post('/',  async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const { error } = courses.validaCourse(req.body);

        if(error){
            throw new Error(error);
        }

        const retorno = await courses.insertCourse(req.body.name, [req.body.usuario]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição POST no banco de dados.');
        }
        courses.debugging("Requisição POST realizada com sucesso.\n");
        res.status(201).send(retorno);
    }
    catch(err){
        courses.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.post('/users/:id',  async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const Curso = await courses.getCoursebyId(req.params.id);

        if(!Curso){
            throw new Error('O curso com o ID informado não foi encontrado.');
        }
        
        const retorno = await courses.insertUsersFromCourse(req.params.id, [req.body.usuario]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição POST no banco de dados.');
        }
        courses.debugging("Requisição POST realizada com sucesso.\n");
        res.status(201).send(retorno);
    }
    catch(err){
        courses.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.put('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }

        const { error } = courses.validaCourse(req.body);

        if(error){
            throw new Error(error);
        }
        const Curso = await courses.getCoursebyId(req.params.id);

        if(!Curso){
            throw new Error('O curso com o ID informado não foi encontrado.');
        }

        const retorno = await courses.updateCourse(req.params.id, req.body.name);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição PUT no banco de dados.');
        }
        courses.debugging("Requisição PUT realizada com sucesso.\n");
        res.status(200).send(retorno);
    }
    catch(err){
        courses.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.delete('/users/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Curso = await courses.getCoursebyId(req.params.id);

        if(!Curso){
            throw new Error('O curso com o ID informado não foi encontrado.');
        }

        const retorno = await courses.removeUsersFromCourse(req.params.id, [req.body.usuario]);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição DELETE no banco de dados.');
        }
        courses.debugging("Requisição DELETE realizada com sucesso.");
        res.status(200).send(retorno);
    }
    catch(err){
        courses.debugging(err.message);
        res.status(400).send(err.message);
    }
});

router.delete('/:id', async (req, res) => {
    try{
        if(!database.isConnected()){
            throw new Error('Sem conexão com o banco de dados');
        }
        const Curso = await courses.getCoursebyId(req.params.id);

        if(!Curso){
            throw new Error('O curso com o ID informado não foi encontrado.');
        }
        const { error } = courses.validaCourse(req.body);

        if(error){
            throw new Error(error.message);
        }

        const retorno = await courses.deleteCourses(req.params.id);

        if(!retorno) {
            throw new Error('Não foi possível fazer a requisição DELETE no banco de dados.');
        }
        courses.debugging("Requisição DELETE realizada com sucesso.\n");
        res.status(200).send(retorno);
    }
    catch(err){
        courses.debugging(err.message);
        res.status(400).send(err.message);
    }
});

export default router;