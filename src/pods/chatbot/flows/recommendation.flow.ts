import { catalogSearchHref, type CatalogSearch } from "@/common/helpers/catalog-search";
import { readCatalogSearch } from "../chatbot.lookup";
import { parseBudget } from "../chatbot.price";
import { describeCatalogSearch } from "../chatbot.search";
import { CHAT_STAYS } from "../chatbot.text";
import { required } from "../chatbot.validation";
import type { ChatStep } from "../chatbot.vm";

// Carrocerías que hay en venta: ofrecer otras llevaría siempre a un catálogo vacío.
const SEARCH_BY_OPTION: Record<string, CatalogSearch> = {
  berlina_type_reco: { bodyType: "Berlina" },
  coupe_type_reco: { bodyType: "Coupe" },
  pickup_type_reco: { bodyType: "Pickup" },
  electric_any_type_reco: { fuel: "Eléctrico" },
};

export const recommendationFlowSteps: Record<string, ChatStep> = {
    recommend_start: {
        id: 'recommend_start',
        message: '¡Claro! Para recomendarte un coche, dime ¿qué tipo de coche buscas?',
        options: [
            {label: 'Berlina', nextStepId: 'recommend_askBudget', value: 'berlina_type_reco'},
            {label: 'Coupé', nextStepId: 'recommend_askBudget', value: 'coupe_type_reco'},
            {label: 'Pick-up', nextStepId: 'recommend_askBudget', value: 'pickup_type_reco'},
            {label: 'Eléctrico (cualquier tipo)', nextStepId: 'recommend_askBudget', value: 'electric_any_type_reco'},
            {label: 'No estoy seguro', nextStepId: 'recommend_askUsage', value: 'unsure_type_reco'},
            {label: 'Volver', nextStepId: 'buyCar_start', value: 'back_to_buy_from_reco_start'}
        ],
        // Se empieza de cero: una recomendación anterior no deja filtros puestos.
        action: async (input) => ({ catalogSearch: SEARCH_BY_OPTION[input] ?? {} }),
    },
    recommend_askUsage: {
        id: 'recommend_askUsage',
        message: "No hay problema. Cuéntame, ¿para qué usarás el coche principalmente? (ej. ciudad, viajes largos, familia...)",
        isUserInput: true, inputPlaceholder: 'Principalmente para...',
        validation: required("Escribe para qué usarás el coche."),
        action: async (input) => ({ catalogSearch: await readCatalogSearch(input) }),
        nextStepIdAfterInput: 'recommend_askBudget',
    },
    recommend_askBudget: {
        id: 'recommend_askBudget',
        message: 'Entendido. ¿Cuál es tu presupuesto aproximado? Si no lo tienes claro, pulsa enviar para omitirlo.',
        isUserInput: true, inputType: 'text', inputPlaceholder: 'Ej: 25.000 €',
        action: async (input, userData) => ({
            catalogSearch: { ...userData.catalogSearch, ...parseBudget(input) },
        }),
        nextStepIdAfterInput: 'recommend_generateLink',
    },
    recommend_generateLink: {
        id: 'recommend_generateLink',
        message: ({ catalogSearch }) => {
            const filters = describeCatalogSearch(catalogSearch);
            return `De acuerdo. Te enseño ${filters ? `en el catálogo los coches con estos filtros: ${filters}` : "todo el catálogo"}. ${CHAT_STAYS}`;
        },
        navigateTo: (userData) => catalogSearchHref(userData.catalogSearch),
        options: [
            {label: 'Nueva recomendación', nextStepId: 'recommend_start', value: 'reco_search_again'},
            {label: 'Menú principal', nextStepId: 'start', value: 'reco_main_menu'}
        ],
    },
};
