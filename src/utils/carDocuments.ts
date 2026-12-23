import "server-only";

// Solo servidor: lo llaman las Server Actions de vehículos, que ya comprueban que el usuario es admin (T-15c1b).

import type { Car } from '@/lib/definitions';
import { abortAfter, getEmbedding } from '@/core/ai';
import { createClient } from '@/core/supabase/server';
import { getUser } from '@/core/auth/get-user';

// Guardar un coche espera a su documento: si Hugging Face no responde, se sigue sin él.
const EMBEDDING_TIMEOUT_MS = 8_000;

export function formatCarDocument(car: Car): string {
  const parts = [
    `Vehículo: ${car.brand} ${car.model}${car.variant ? ` ${car.variant}` : ''}, Año: ${car.year}.`,
    `Condición: ${car.condition}${car.condition !== 'Vendido' && car.condition !== 'Reservado' ? ', disponible en stock.' : '.'}`, // Añadido "disponible en stock"
    `Precio: ${car.price.toLocaleString('es-ES')}€.`,
    `Ubicación: ${car.location || 'No especificada'}. Kilometraje: ${car.mileage.toLocaleString('es-ES')} km.`,
    `Carrocería: ${car.bodyType || 'No especificada'}. Combustible: ${car.fuel}. Transmisión: ${car.transmission || 'No especificada'}.`,
    `Etiqueta ambiental: ${car.environmentalTag || 'No especificada'}. Color: ${car.color}.`,
    `Puertas: ${car.doors || 'N/A'}. Asientos: ${car.seats || 'N/A'}.`,
    car.power ? `Potencia: ${car.power} CV.` : '',
    car.engineDisplacement ? `Cilindrada: ${car.engineDisplacement} cc.` : '',
    car.electricRange ? `Autonomía eléctrica: ${car.electricRange} km.` : '',
    car.batteryCapacity ? `Capacidad batería: ${car.batteryCapacity} kWh.` : '',
    car.ivaDeductible ? 'IVA deducible.' : '',
    car.description ? `Descripción: ${car.description.substring(0, 250)}...` : '',
    car.features && car.features.length > 0 ? `Características: ${car.features.slice(0, 7).join(', ')}.` : '',
  ];
  return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}


export async function updateCarDocument(car: Car): Promise<{ success: boolean; message: string }> {
  const user = await getUser();

  if (!user) {
    console.error("[updateCarDocument] No hay usuario autenticado para realizar la operación en 'documentos'.");
    return { success: false, message: "Usuario no autenticado para actualizar documentos." };
  }

  if (!car.id) {
    console.error("[updateCarDocument] Falta el ID del vehículo.");
    return { success: false, message: "El ID del vehículo es necesario." };
  }
  const content = formatCarDocument(car);
  const limit = abortAfter(EMBEDDING_TIMEOUT_MS);

  try {
    const embedding = await getEmbedding(content, limit.signal);
    
    const documentToUpsert = {
      car_id: car.id,
      content,
      embedding,
      file_name: car.slug || `car-${car.id}`, 
      metadata: { lastUpdated: new Date().toISOString() } 
    };
    
    const supabase = await createClient();
    const { error } = await supabase
      .from('documentos')
      .upsert(documentToUpsert, { onConflict: 'car_id' });

    if (error) {
      console.error(`Error al hacer upsert en 'documentos' para car_id ${car.id}:`, error);
      return { success: false, message: `Error al actualizar el documento: ${error.message}` };
    }
    
    return { success: true, message: 'Documento del vehículo actualizado para el chatbot.' };

  } catch (err) {
    console.error(`[updateCarDocument] Excepción al procesar car_id ${car.id}:`, err);
    const reason = err instanceof Error ? err.message : String(err);
    return { success: false, message: `Excepción al actualizar documento: ${reason}` };
  } finally {
    limit.clearTimer();
  }
}
