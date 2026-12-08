import * as Courses from './courses.js';
import mongoose from 'mongoose';
import debug from 'debug';
import Joi from 'joi';

export const debugging = debug('aplicacao:database-Users')

export const schema = new mongoose.Schema({
    isGold: {
        type: Boolean,
        default: false
    },
    phone:{
        type: String,
        required: true,
        min: 10,
        max: 15
    },
    name: {
        type: String,
        required: true,
        min: 2,
        max: 100
    }
});

export const usuarios = mongoose.model('usuarios',schema);

export async function getUser(){
    const userGet = await usuarios
        .find()
        .sort('name');
    return userGet;
}

export async function getUserbyId(idUser){
    const userGetId = await usuarios
    .find({
        _id: idUser
    })
    return userGetId.length>0 ? userGetId : null;
}

export async function getUserCoursesbyId(idUser){
    const cursosUsuario = await Courses.cursos
    .find({
        usuario: idUser
    })
    .select('name')

    return cursosUsuario.length>0 ? cursosUsuario : null;
}

export async function insertUser(nome, ouro, telefone){
    const Usuario = new usuarios({
        name: nome,
        isGold: ouro,
        phone: telefone
    });

    try {
        return await Usuario.save();
    }
    catch(err){
        debugging("Função insertUser: ", err.message);
        return;
    }
}

export async function updateUser(id, nome, ouro, telefone){
    try {
        const Usuario = await usuarios.findByIdAndUpdate(id,{   
            $set:{
                name: nome,
                isGold: ouro,
                phone: telefone
            },
        },{new : true});
        return Usuario;
    }
    catch(err){
        debugging("Função updateUser: ", err.message);
        return;
    }
}

export async function deleteUser(id){
    try {
        const Usuario = await usuarios.findByIdAndDelete(id);
        return Usuario;
    }
    catch(err){
        debugging("Função deleteUser: ", err.message);
        return;
    }
}

export function validaUser(usuarios){
    const schema = Joi.object({
        name: Joi.string()
        .min(2)
        .max(100)
        .required(),
        isGold: Joi.boolean()
        .required()
        .default(false),
        phone: Joi.string()
        .min(10)
        .max(15)
        .required()
    })

    return schema.validate(usuarios)
}

export * from "./users.js";