import express from 'express';
import debug from 'debug';

const router = express.Router();
export const debugging = debug('aplicacao:HomePage')

router.get('/', (req, res) => {
    debugging('Rota da Homepage');
    res.render('index', {title: "Meu App", message: "Olá"});
});

export default router;