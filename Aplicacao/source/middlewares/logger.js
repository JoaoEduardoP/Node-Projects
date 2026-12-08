export function logging(req, res, next){
    console.log('Logando... \n---------------------------------------');
    next();
}