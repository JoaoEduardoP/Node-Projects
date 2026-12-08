import mongoose from 'mongoose';
import debug from 'debug';
import Joi from 'joi';

export const debugging = debug('aplicacao:database-Categories')

export const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        min: 2,
        max: 100
    },
    quantidade: {
        type: Number,
        min: 0,
        default: 0
    },
    curso: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'cursos',
    }]
});

export const categorias = mongoose.model('categorias',schema);

export async function getCategory(){
    const CategoryGet = await categorias
        .find()
        .populate({
            path: 'curso',
            select: 'name'
        })
        .sort('name');
    return CategoryGet;
}

export async function getCoursesByCategoryId(idCategory){
    const CategoryGetId = await categorias
    .find({
        _id: idCategory
    })
    .populate({
        path: 'curso',
        select: 'name'
    });
    return CategoryGetId.length>0 ? CategoryGetId[0].curso : null;
}

export async function getCategorybyId(idCategory){
    const CategoryGetId = await categorias
    .find({
        _id: idCategory
    })
    .populate('curso');
    return CategoryGetId.length>0 ? CategoryGetId : null;
}

export async function getCourseIdByCategoryId(idCategory, idCourse) {
    try {
        const Category = await categorias.findOne({
            _id: idCategory,
            curso: idCourse
        }).select('curso');

        if (!Category) {
            throw new Error('Curso ou Categoria não encontrado no banco de dados.');
        }

        const cursoFiltrado = await categorias.populate(Category, {
            path: 'curso',
            select: 'name',
            match: { _id: idCourse }
        });

        return cursoFiltrado.curso.length > 0 ? cursoFiltrado.curso[0] : null;
    } catch (err) {
        debugging("Função getCourseIdByCategoryId: ", err.message);
        return null;
    }
}

export async function insertCategory(nome, cursosArray = []){

    if (!Array.isArray(cursosArray)) {
        cursosArray = [];
    }

    cursosArray = cursosArray.filter(curso => curso !== undefined);

    if (Array.isArray(cursosArray[0])) {
        cursosArray = cursosArray.flat();
    }
    
    const Categoria = new categorias({
        name: nome,
        quantidade: cursosArray.length,
        curso: cursosArray
    });

    try {
        return await Categoria.save();
    }
    catch(err){
        debugging("Função insertCategory: ", err.message);
        return;
    }
}

export async function insertCoursesFromCategory(id, cursosArray){
    try {

        if (Array.isArray(cursosArray[0])) {
            cursosArray = cursosArray.flat();
        }

        const cursoAtual = await categorias.findById(id).select('curso');
        if (!cursoAtual) {
            throw new Error('Categoria não encontrado no banco de dados.');
        }

        const cursosExistentes = cursoAtual.curso.map(String); 
        const cursosParaAdicionar = cursosArray.filter(courseId => !cursosExistentes.includes(courseId)); 
        
        const Categoria = await categorias.findByIdAndUpdate(id,{
            $addToSet:{
                curso: { $each: cursosArray }
            },
            $inc: {
                quantidade: cursosParaAdicionar.length
            }
        },{new : true});
        return Categoria;
    }
    catch(err){
        debugging("Função insertCoursesFromCategory: ", err.message);
        return;
    }
}

export async function updateCategory(id, nome){
    try {
        const Categoria = await categorias.findByIdAndUpdate(id,{
            $set:{
                name: nome
            }
        },{new : true});
        return Categoria;
    }
    catch(err){
        debugging("Função updateCategory: ", err.message);
        return;
    }
}

export async function removeCoursesFromCategory(id, cursosArray) {
    try {
        const cursoAtual = await categorias.findById(id).select('curso');

        if (!cursoAtual) {
            throw new Error('Categoria não encontrado no banco de dados.');
        }

        if (cursosArray.length === 0) {
            throw new Error('Nenhum usuário foi fornecido para remoção.');
        }

        if (Array.isArray(cursosArray[0])) {
            cursosArray = cursosArray.flat();
        }

        const CursoAtualizado = await categorias.findByIdAndUpdate(id,{ 
            $pull: { 
                curso: { 
                    $in: cursosArray 
                }
            },
            $inc: {
                quantidade: -cursosArray.length
            } 
        },{ new: true });
        return CursoAtualizado;
    } 
    catch (err) {
        debugging("Função removeCoursesFromCategory: ", err.message);
        return;
    }
}

export async function deleteCategory(id){
    try {
        const Categoria = await categorias.findByIdAndDelete(id);
        return Categoria;
    }
    catch(err){
        debugging("Função deleteCategory: ", err.message);
        return;
    }
}

export function validaCategory(categorie){
    const schema = Joi.object({
        name: Joi.string()
        .min(2)
        .max(100)
        .required(),
        quantidade: Joi.number()
        .min(0),
        curso: Joi.array()
    });

    return schema.validate(categorie);
}

export * from "./categories.js";