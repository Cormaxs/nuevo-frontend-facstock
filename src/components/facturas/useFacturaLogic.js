import { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import {
    AFIP_DOC_TIPOS,
    AFIP_ALICUOTAS_IVA,
    CONDICIONES_IVA_RECEPTOR,
    COMPROBANTES_CON_IVA_DESGLOSADO,
    AFIP_TIPOS_COMPROBANTE
} from '../../constants/afipConstants.js';
import { facturasService } from '../../services/afip/facturas/facturacion.js';
import { FacturacionRequerimentos } from '../../utils/facturacionHelper.js';

export const useFacturaLogic = ({ user, empresa }) => {
    // Estados para la cabecera
    const [puntosVenta, setPuntosVenta] = useState([]);
    const [pvSeleccionado, setPvSeleccionado] = useState(null);
    const [tipoCbte, setTipoCbte] = useState(11);
    const [proximoNumero, setProximoNumero] = useState(null);
    const [loadingConfig, setLoadingConfig] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Estados del modal de productos
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Cargar puntos de venta al montar
    useEffect(() => {
        const iniciarConfig = async () => {
            if (!user?.empresa) return;
            try {
                const config = await FacturacionRequerimentos.obtenerConfiguracionPuntosVenta(user.empresa);
                setPuntosVenta(config.todos);
                setPvSeleccionado(config.principal);
            } catch (err) {
                console.error("Error al cargar puntos de venta", err);
            } finally {
                setLoadingConfig(false);
            }
        };
        iniciarConfig();
    }, [user?.empresa]);

    // Obtener próximo número cuando cambia punto de venta o tipo de comprobante
    useEffect(() => {
        const obtenerNumero = async () => {
            if (!user?.idDbAfip || !pvSeleccionado || !empresa) return;
            try {
                const num = await FacturacionRequerimentos.obtenerProximoNumero({
                    idDbAfip: user.idDbAfip,
                    puntoVenta: pvSeleccionado.numero,
                    tipoComprobante: Number(tipoCbte),
                    datosEmpresa: empresa
                });
                setProximoNumero(num);
            } catch (err) {
                console.error("Error al obtener próximo número", err);
                setProximoNumero(null);
            }
        };
        obtenerNumero();
    }, [pvSeleccionado, tipoCbte, user?.idDbAfip, empresa]);

    // Configuración del formulario
    const { register, control, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            concepto: 1,
            docTipo: 80,
            docNro: '',
            condicionIVAReceptor: 5,
            moneda: 'PES',
            formaPago: 'Contado',
            items: []
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    const watchedItems = useWatch({ control, name: "items" });
    const condicionIVA = useWatch({ control, name: "condicionIVAReceptor" });

    const esTipoA = useMemo(
        () => COMPROBANTES_CON_IVA_DESGLOSADO.includes(Number(tipoCbte)),
        [tipoCbte]
    );

    const validation = useMemo(() => {
        const t = Number(tipoCbte);
        const c = Number(condicionIVA);
        if (t === 1 && ![1, 6].includes(c)) {
            return {
                isValid: false,
                msg: "La Factura A solo puede emitirse a Responsables Inscriptos o Monotributistas."
            };
        }
        return { isValid: true, msg: "" };
    }, [tipoCbte, condicionIVA]);

    const totales = useMemo(() => {
        let netoAcumulado = 0;
        let ivaAcumulado = 0;
        const ivaAgrupado = {};

        watchedItems?.forEach(item => {
            const cant = Number(item.cantidad) || 0;
            const precioIngresado = Number(item.precioUnitario) || 0;
            const alicuotaObj = AFIP_ALICUOTAS_IVA.find(a => a.id === Number(item.alicuotaIVA));
            const porcentaje = alicuotaObj ? alicuotaObj.value : 0;

            if (esTipoA) {
                const neto = Number((cant * precioIngresado).toFixed(2));
                const iva = Number((neto * porcentaje).toFixed(2));
                netoAcumulado += neto;
                ivaAcumulado += iva;

                if (item.alicuotaIVA) {
                    if (!ivaAgrupado[item.alicuotaIVA]) {
                        ivaAgrupado[item.alicuotaIVA] = { id: Number(item.alicuotaIVA), baseImponible: 0, importe: 0 };
                    }
                    ivaAgrupado[item.alicuotaIVA].baseImponible += neto;
                    ivaAgrupado[item.alicuotaIVA].importe += iva;
                }
            } else {
                const totalFila = Number((cant * precioIngresado).toFixed(2));
                const neto = Number((totalFila / (1 + porcentaje)).toFixed(2));
                const iva = Number((totalFila - neto).toFixed(2));

                netoAcumulado += neto;
                ivaAcumulado += iva;

                if (item.alicuotaIVA) {
                    if (!ivaAgrupado[item.alicuotaIVA]) {
                        ivaAgrupado[item.alicuotaIVA] = { id: Number(item.alicuotaIVA), baseImponible: 0, importe: 0 };
                    }
                    ivaAgrupado[item.alicuotaIVA].baseImponible += neto;
                    ivaAgrupado[item.alicuotaIVA].importe += iva;
                }
            }
        });

        return {
            neto: Number(netoAcumulado.toFixed(2)),
            ivaTotal: Number(ivaAcumulado.toFixed(2)),
            total: Number((netoAcumulado + ivaAcumulado).toFixed(2)),
            ivaArray: Object.values(ivaAgrupado).map(v => ({
                id: v.id,
                baseImponible: Number(v.baseImponible.toFixed(2)),
                importe: Number(v.importe.toFixed(2))
            }))
        };
    }, [watchedItems, esTipoA]);

    const onSelectProducto = (prod) => {
        const alicuotaMapeada = AFIP_ALICUOTAS_IVA.find(a => a.label === `${prod.alic_IVA}%`)?.id || 5;
        const porcentajeIva = prod.alic_IVA / 100;

        const precioParaInput = esTipoA
            ? Number((prod.precioLista / (1 + porcentajeIva)).toFixed(2))
            : prod.precioLista;

        append({
            codigo: prod.codigoInterno || 'S/C',
            descripcion: prod.producto,
            cantidad: 1,
            precioUnitario: precioParaInput,
            alicuotaIVA: alicuotaMapeada
        });
        setIsModalOpen(false);
    };

    const onFormSubmit = async (data) => {
        if (!validation.isValid) return;

        setIsSubmitting(true);

        const itemsParaAfip = data.items.map(it => {
            const alicObj = AFIP_ALICUOTAS_IVA.find(a => a.id === Number(it.alicuotaIVA));
            const porcentaje = alicObj?.value || 0;
            const cant = Number(it.cantidad);
            const precioIngresado = Number(it.precioUnitario);

            const netoUnitario = esTipoA
                ? precioIngresado
                : precioIngresado / (1 + porcentaje);

            const precioUnitarioAfip = esTipoA
                ? netoUnitario
                : precioIngresado;

            const subtotalNeto = netoUnitario * cant;
            const iva = Number((subtotalNeto * porcentaje).toFixed(2));

            return {
                ...it,
                cantidad: cant,
                precioUnitario: Number(precioUnitarioAfip.toFixed(2)),
                subtotal: Number(subtotalNeto.toFixed(2)),
                iva: iva
            };
        });

        const payload = {
            id: user.idDbAfip,
            cuit: empresa.cuit,
            servicio: "wsfe",
            factura: {
                puntoVenta: Number(pvSeleccionado?.numero),
                tipoComprobante: Number(tipoCbte),
                numeroFactura: proximoNumero,
                concepto: Number(data.concepto),
                docTipo: Number(data.docTipo),
                docNro: Number(data.docNro),
                condicionIVAReceptor: Number(data.condicionIVAReceptor),
                importeNeto: totales.neto,
                importeIVA: totales.ivaTotal,
                importeTotal: totales.total,
                importeNoGravado: 0,
                importeExento: 0,
                importeTributos: 0,
                moneda: data.moneda,
                cotizacion: 1,
                formaPago: data.formaPago,
                fecha: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
                items: itemsParaAfip,
                iva: totales.ivaArray
            }
        };

        try {
            console.log("Payload para AFIP:", payload);
            const response = await facturasService.emitirfacturas(payload);
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(pdfBlob);
            window.open(url, '_blank');
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        } catch (error) {
            console.error("❌ Error:", error);
            alert("Error al generar el comprobante.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        // Estados de configuración
        loadingConfig,
        puntosVenta,
        pvSeleccionado,
        setPvSeleccionado,
        tipoCbte,
        setTipoCbte,
        proximoNumero,
        // Estados del modal
        isModalOpen,
        setIsModalOpen,
        // Formulario
        register,
        control,
        errors,
        handleSubmit: handleSubmit(onFormSubmit),
        // Field array
        fields,
        append,
        remove,
        // Datos observados
        watchedItems,
        condicionIVA,
        // Derivados
        esTipoA,
        validation,
        totales,
        // Handlers
        onSelectProducto,
        // Otros
        isSubmitting,
        fieldsLength: fields.length
    };
};