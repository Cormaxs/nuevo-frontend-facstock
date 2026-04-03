import React, { useState, useEffect } from 'react';
import ModalGenerico from '../../components/modal/ModalGenerico.jsx';
import PuntoVentaForm from '../../components/puntoDeVenta/PuntoVentaForm.jsx';
import GenericTable from '../../components/tables/GenericTable.jsx';
import { useAuth } from '../../contexts/auth/authContext.jsx';
import Swal from 'sweetalert2';
// Importamos la clase (asegúrate de que la ruta sea correcta)
import { FacturacionRequerimentos } from '../../utils/facturacionHelper.js';

const PuntosDeVentas = () => {
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Estados para la tabla
    const [puntos, setPuntos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState(null);

    // 1. Cargar datos usando ÚNICAMENTE el helper
    const cargarPuntos = async (page = 1) => {
        const idEmpresa = user?.empresa;
        if (!idEmpresa) return;
    
        setLoading(true);
        try {
            // Llamamos a la clase que ya maneja la desestructuración del backend
            const config = await FacturacionRequerimentos.obtenerConfiguracionPuntosVenta(idEmpresa);
            
            console.log("Configuración obtenida del Helper:", config);

            // Seteamos la lista de puntos (el helper ya devolvió el array limpio en 'todos')
            setPuntos(config.todos);
            
            // Seteamos la paginación si el helper la devolvió
            if (config.pagination) {
                setPagination({
                    page: config.pagination.currentPage,
                    pages: config.pagination.totalPages,
                    total: config.pagination.totalPuntosDeVenta
                });
            }
        } catch (error) {
            console.error("Error al cargar puntos de venta:", error);
            Swal.fire('Error', 'No se pudo sincronizar la lista de puntos de venta', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarPuntos();
    }, [user?.empresa]);

    // 2. Manejo de éxito en creación
    const handleSuccess = (nuevoPunto) => {
        setIsModalOpen(false);
        Swal.fire({
            title: '¡Listo!',
            text: 'Punto de venta configurado',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
        });
        cargarPuntos(); // Recargamos usando la lógica de la clase
    };

    return (
        <div className="container-fluid" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ margin: 0, fontWeight: '700' }}>Gestión de Puntos de Ventas</h1>
                    <small style={{ color: '#666' }}>Bocas de expendio registradas para facturación electrónica</small>
                </div>
                
                <button 
                    className="btn btn-primary" 
                    onClick={() => setIsModalOpen(true)}
                    style={{ borderRadius: '8px' }}
                >
                    <i className="fas fa-plus"></i> Nuevo Punto de Venta
                </button>
            </div>

            <div style={{ width: '100%', marginTop: '20px' }}>
                <GenericTable 
                    data={puntos} 
                    type="puntosVenta" 
                    pagination={pagination} 
                    onPageChange={cargarPuntos}
                    loading={loading}
                    onRowClick={(pv) => {
                        // Podemos usar otra utilidad de la clase para validar rápido
                        const checks = FacturacionRequerimentos.validarPuntoVentaParaFacturar(pv);
                        if(!checks.valido) {
                            console.warn("Este punto de venta tiene datos faltantes:", checks.faltantes);
                        }
                    }}
                />
            </div>

            <ModalGenerico 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title="Configurar Nuevo Punto de Venta"
                width="600px"
            >
                <PuntoVentaForm 
                    idEmpresa={user?.empresa}
                    onSuccess={handleSuccess}
                    onCancel={() => setIsModalOpen(false)}
                />
            </ModalGenerico>
        </div>
    );
};

export default PuntosDeVentas;