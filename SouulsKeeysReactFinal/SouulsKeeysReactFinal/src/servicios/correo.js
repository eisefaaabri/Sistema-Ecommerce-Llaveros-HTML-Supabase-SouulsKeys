import emailjs from '@emailjs/browser';
import { formatMonedaUsd } from '@/utils/moneda';

/**
 * Función para enviar una factura o recibo por correo.
 * @param {Object} datos 
 * @param {string} datos.userEmail Correo del cliente
 * @param {string} datos.userName Nombre del cliente
 * @param {string} datos.orderId Código del pedido
 * @param {number} datos.total Total de la compra
 * @param {Array} datos.cartItems Array de productos en el carrito
 */
export const enviarReciboCorreo = async ({ userEmail, userName, orderId, total, cartItems }) => {
  // Las credenciales de EmailJS se leen de las variables de entorno de Vite
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn('⚠️ Credenciales de EmailJS no configuradas en el archivo .env. Saltando envío de correo.');
    return { success: false, error: 'Credenciales faltantes' };
  }

  // Preparamos los datos exactamente como los espera la plantilla del usuario
  const templateParams = {
    email: userEmail,
    order_id: orderId,
    // EmailJS soporta arreglos si habilitan la opción de variables dinámicas,
    // o iterará sobre este arreglo para llenar el bloque {{#orders}}
    orders: cartItems.map(item => ({
      image_url: item.imageUrl,
      name: item.name,
      units: item.quantity,
      // Se formatea sin el símbolo $, ya que la plantilla incluye el $ antes de la variable
      price: (item.price * item.quantity).toFixed(2)
    })),
    // Objetos anidados para {{cost.shipping}}, etc.
    cost: {
      shipping: '0.00',
      tax: '0.00',
      total: total.toFixed(2)
    }
  };

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
    console.log('✅ Correo de recibo enviado con éxito', response.status, response.text);
    return { success: true };
  } catch (err) {
    console.error('❌ Error al enviar el recibo por correo:', err);
    return { success: false, error: err };
  }
};
