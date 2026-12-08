import mongoose from 'mongoose';
import debug from 'debug';
import Joi from 'joi';

export const debugging = debug('aplicacao:database-Courses')

export const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        min: 2,
        max: 100
    },
    usuario: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'usuarios',
    }]
});

export const cursos = mongoose.model('cursos',schema);

export async function getCourse(){
    const courseGet = await cursos
        .find()
        .populate('usuario') //.populate('usuario', 'name -_id') para retornar apenas o nome do usuário
        .sort('name');
    return courseGet;
}

export async function getUsersByCourseId(idCourse){
    const courseGetId = await cursos
    .find({
        _id: idCourse
    })
    .populate('usuario');
    return courseGetId.length>0 ? courseGetId[0].usuario : null;
}

export async function getCoursebyId(idCourse){
    const courseGetId = await cursos
    .find({
        _id: idCourse
    })
    .populate('usuario');
    return courseGetId.length>0 ? courseGetId : null;
}

export async function getUserIdByCourseId(idCourse, idUser) {
    try {
        const course = await cursos.findOne({
            _id: idCourse,
            usuario: idUser
        }).select('usuario');

        if (!course) {
            throw new Error('Usuário ou Curso não encontrado no banco de dados.');
        }

        const usuarioFiltrado = await cursos.populate(course, {
            path: 'usuario',
            match: { _id: idUser }
        });

        return usuarioFiltrado.usuario.length > 0 ? usuarioFiltrado.usuario[0] : null;
    } catch (err) {
        debugging("Função getUserIdByCourseId: ", err.message);
        return null;
    }
}

export async function insertCourse(nome, usuariosArray){
    
    if (Array.isArray(usuariosArray[0])) {
        usuariosArray = usuariosArray.flat();
    }
    
    const Curso = new cursos({
        name: nome,
        usuario: usuariosArray
    });

    try {
        return await Curso.save();
    }
    catch(err){
        debugging("Função insertCourse: ", err.message);
        return;
    }
}

export async function insertUsersFromCourse(id, usuariosArray){
    try {

        const camposUpdate = {};

        if (Array.isArray(usuariosArray[0])) {
            usuariosArray = usuariosArray.flat();
        }

        const cursoAtual = await cursos.findById(id).select('usuario');
        if (!cursoAtual) {
            throw new Error('Curso não encontrado no banco de dados.');
        }

        const usuariosExistentes = cursoAtual.usuario.map(String); 
        const usuariosParaAdicionar = usuariosArray.filter(userId => !usuariosExistentes.includes(userId)); 

        if (usuariosParaAdicionar.length > 0) {
            camposUpdate.$push = { usuario: { $each: usuariosParaAdicionar } };
        }
        
        const Curso = await cursos.findByIdAndUpdate(id,
            camposUpdate,
            {new : true});
        return Curso;
    }
    catch(err){
        debugging("Função insertUsersFromCourse: ", err.message);
        return;
    }
}

export async function updateCourse(id, nome){
    try {
        const Curso = await cursos.findByIdAndUpdate(id,{
            $set:{
                name: nome
            }
        },{new : true});
        return Curso;
    }
    catch(err){
        debugging("Função updateCourse: ", err.message);
        return;
    }
}

export async function removeUsersFromCourse(id, usuariosArray) {
    try {
        const cursoAtual = await cursos.findById(id).select('usuario');

        if (!cursoAtual) {
            throw new Error('Curso não encontrado no banco de dados.');
        }

        if (usuariosArray.length === 0) {
            throw new Error('Nenhum usuário foi fornecido para remoção.');
        }

        if (Array.isArray(usuariosArray[0])) {
            usuariosArray = usuariosArray.flat();
        }

        const CursoAtualizado = await cursos.findByIdAndUpdate(id,{ 
            $pull: { 
                usuario: { 
                    $in: usuariosArray 
                }
            } 
        },{ new: true });
        return CursoAtualizado;
    } 
    catch (err) {
        debugging("Função removeUsersFromCourse: ", err.message);
        return;
    }
}

export async function deleteCourses(id){
    try {
        const Curso = await cursos.findByIdAndDelete(id);
        return Curso;
    }
    catch(err){
        debugging("Função deleteCourses: ", err.message);
        return;
    }
}

export function validaCourse(course){
    const schema = Joi.object({
        name: Joi.string()
        .min(2)
        .max(100)
        .required(),
        usuario: Joi.array()
    });

    return schema.validate(course);
}

export * from "./courses.js";