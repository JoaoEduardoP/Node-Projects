import mongoose from 'mongoose';
import debug from 'debug';
import config from 'config';

export const debugDb = debug('aplicacao:database')
const urlDatabase = config.get('database.url');
const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    heartbeatFrequencyMS: 10000,
};

let recconectTries = 0;
let isReconnecting = false;

export async function connectDataBase(){
    var DataBase = mongoose.connect(urlDatabase, options)

    var TimeOut = new Promise((resolve, reject) => {
        setTimeout(() => {
            reject(new Error('Tempo esgotado ao tentar conectar ao Banco de Dados'));  
        }, 4000);
    });
    
    try{
        await Promise.race([DataBase, TimeOut]);
        debugDb('Conexão com o Banco de Dados estabelecida');
        recconectTries = 0;
        return DataBase;
    }
    catch(err){
        if(recconectTries < 5){
        debugDb(err.message);
        }
        return;
    }
}

export var DataBase = await connectDataBase();
export const isConnected = () => mongoose.connection.readyState === 1;

// Monitorar eventos de conexão
mongoose.connection.on('connected', () => {
    debugDb('Conexão Reestabelecida ao MongoDB.');
});

mongoose.connection.on('disconnected', () => {
    // Iniciar reconexão apenas se não estiver já tentando
    if (!isReconnecting) {
        isReconnecting = true;
        recconectTries++;
        if(recconectTries < 5){
            debugDb('Conexão Perdida, Iniciando tentativa de reconexão...');
        }
        else{
            if (recconectTries === 5) {
                debugDb('Conexão Perdida, a API não conseguiu se reconectar ao Banco de Dados, mas continuará fazendo tentativas sem Logs de execução.');
            }
        }
        connectDataBase().finally(() => {
            isReconnecting = false;
        });
    }
});

// Captura eventos de encerramento
process.on('SIGINT', async () => {
    await mongoose.connection.close();
    debugDb('Mongoose conexão fechada devido à interrupção do processo.');
    process.exit(0);
});

// Exportando o módulo DataBase
export * from './mongodb.js';