import React from 'react';
import FacturasForm from '../../components/facturas/facturasForm.jsx';

//datos a obtener
//idDbAfip, cuit, servicio, puntoVenta, numeroFactura, 

const CreateFacturas = () => {
    
    const handleInvoiceSubmit = async (data) => {
        try {
            // Aquí llamarías a tu API que conecta con AFIP (ARCA)
            console.log("Enviando a Facstock Backend:", data);
            
            // const response = await fetch('/api/facturacion/crear', {
            //     method: 'POST',
            //     body: JSON.stringify(data)
            // });
            
            alert("Solicitando CAE a ARCA...");
        } catch (error) {
            console.error("Error al facturar", error);
        }
    };

    return (
        <div className="page-container">
    
            <FacturasForm></FacturasForm>
        </div>
    );
};

export default CreateFacturas;