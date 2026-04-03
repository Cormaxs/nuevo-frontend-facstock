import api from '../../api/api.js';


export const puntosVentaService = {
    
    // CRUD EMPRESA --------------------------------------------------------------------------------        

    crearPuntoVenta : (datos) => api.post('/api/v1/point-sales/create', datos), //empresa es la empresa normal no la de los datos en afip
    obtenerPuntosVenta : (idEmpresa) => api.get('/api/v1/point-sales/'+ idEmpresa),//empresa es la misma del local
    //agregar las ediciones de los ultimos numero de comprobantes automaticos desde el backend y edicion de campos esde el fonted

}