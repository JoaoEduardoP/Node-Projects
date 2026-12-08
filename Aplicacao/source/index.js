import * as logger from './middlewares/logger.js';
import * as autenticating from './middlewares/autenticator.js';
import * as dbstatus from './middlewares/dbstatus.js';
import categories from './routes/categories.js';
import courses from './routes/courses.js';
import user from './routes/users.js';
import homepage from './routes/homepage.js';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import config from 'config';
import debug from 'debug';

const aplicacao = express();
const porta = process.env.PORT || 3000;
const debugstartup = debug('aplicacao:startup');
const debugambiente = debug('aplicacao:ambiente');

// Configuração da Aplicação
debugstartup(`Aplicação: ${config.get('name')}`);

if(aplicacao.get('env') === 'development'){
    aplicacao.use(morgan('tiny'));
    debugstartup('Morgan habilitado...');
}

// Configuração de ambiente
debugambiente(`Ambiente: ${aplicacao.get('env')}`);
debugambiente(`Mail: ${config.get('mail.host')}`);
debugambiente(`Senha da Aplicação: ${config.get('mail.password')}`);

// Configuração de view engine
aplicacao.set('view engine', 'pug');
aplicacao.set('views', './views');

// Configuração de middlewares
aplicacao.use(express.json());
aplicacao.use(helmet());
aplicacao.use(express.urlencoded({ extended: true }));
aplicacao.use('/static',express.static('../public'));

// Configuração de middlewares personalizados
aplicacao.use(dbstatus.checkDbConnection);
aplicacao.use(logger.logging);
aplicacao.use(autenticating.autenticating);

// Definindo rotas para a view da home
aplicacao.use('/', homepage)
// Definindo rotas para a view de categorias
aplicacao.use('/api/categories', categories);
// Definindo rotas para a view de cursos
aplicacao.use('/api/courses', courses);
// Definindo rotas para a view de usuários
aplicacao.use('/api/users', user);

aplicacao.listen(porta, () => {
    debugstartup(`Aplicação rodando na Porta: ${porta}...`);
});