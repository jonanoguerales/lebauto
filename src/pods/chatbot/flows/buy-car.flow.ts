import { catalogSearchHref } from "@/common/helpers/catalog-search";
import { readCatalogSearch } from "../chatbot.lookup";
import { describeCatalogSearch, refineCatalogSearch } from "../chatbot.search";
import { CHAT_STAYS } from "../chatbot.text";
import { required } from "../chatbot.validation";
import type { ChatStep, UserData } from "../chatbot.vm";

function searchResultMessage({ searchUnderstood, catalogSearch }: UserData): string {
  const filters = describeCatalogSearch(catalogSearch);
  if (searchUnderstood) return `Te enseño en el catálogo los coches con estos filtros: ${filters}. ${CHAT_STAYS}`;
  return `No he reconocido ninguna marca, modelo, tipo, combustible, color ni precio en lo que has escrito, así que ${
    filters ? `dejo la búsqueda como estaba: ${filters}` : "te enseño todo el catálogo"
  }. ${CHAT_STAYS}`;
}

export const buyCarFlowSteps: Record<string, ChatStep> = {
  buyCar_start: {
    id: 'buyCar_start',
    message: '¡Genial que quieras comprar un coche! ¿Tienes algún modelo o tipo en mente, o prefieres que te ayude a encontrar uno?',
    options: [
      { label: 'Tengo una idea', nextStepId: 'buyCar_askPreferences', value: 'buy_have_idea'},
      { label: 'Ayúdame a elegir', nextStepId: 'recommend_start', value: 'buy_need_help_choosing'},
      { label: 'Ver coches eléctricos', nextStepId: 'showElectricCarsCatalog', value: 'buy_see_electric'},
      { label: 'Ver todo el catálogo', nextStepId: 'showAllCarsCatalog', value: 'buy_see_all'},
      { label: 'Volver', nextStepId: 'start', value: 'back_to_main_from_buy'}
    ],
  },
  buyCar_askPreferences: {
    id: 'buyCar_askPreferences',
    message: 'Perfecto. Dime qué características buscas (ej: marca, tipo, presupuesto, color, combustible...).',
    isUserInput: true,
    inputPlaceholder: 'Ej: berlina negra diésel hasta 25.000 €',
    validation: required("Escribe qué coche buscas."),
    action: async (input) => {
      const catalogSearch = await readCatalogSearch(input);
      return { catalogSearch, searchUnderstood: Object.keys(catalogSearch).length > 0 };
    },
    nextStepIdAfterInput: 'buyCar_showFilteredCatalog',
  },
  buyCar_showFilteredCatalog: {
    id: 'buyCar_showFilteredCatalog',
    message: searchResultMessage,
    navigateTo: (userData) => catalogSearchHref(userData.catalogSearch),
    options: [
        {label: 'Refinar búsqueda', nextStepId: 'buyCar_refineSearch', value: 'refine_search'},
        {label: 'Ayuda para elegir (guiado)', nextStepId: 'recommend_start', value: 'go_to_recommendation_flow'},
        {label: 'Volver a opciones de compra', nextStepId: 'buyCar_start', value: 'back_to_buy_options'}
    ],
  },
  buyCar_refineSearch: {
    id: 'buyCar_refineSearch',
    message: ({ catalogSearch }) =>
      `De acuerdo. Ahora ves: ${describeCatalogSearch(catalogSearch) || "todo el catálogo"}. ¿Qué quieres cambiar o añadir?`,
    isUserInput: true,
    inputPlaceholder: 'Ej: automático',
    validation: required("Escribe qué quieres cambiar."),
    action: async (input, userData) => {
      const added = await readCatalogSearch(input);
      if (Object.keys(added).length === 0) return { searchUnderstood: false };
      return {
        searchUnderstood: true,
        catalogSearch: refineCatalogSearch(userData.catalogSearch ?? {}, added),
      };
    },
    nextStepIdAfterInput: 'buyCar_showFilteredCatalog',
  },
  showElectricCarsCatalog: {
    id: 'showElectricCarsCatalog',
    message: `¡Claro! Te enseño nuestros coches eléctricos. ${CHAT_STAYS}`,
    navigateTo: catalogSearchHref({ fuel: "Eléctrico" }),
    options: [
        {label: '¿Qué características tienen?', nextStepId: 'askAboutElectricFeatures'},
        {label: 'Volver', nextStepId: 'buyCar_start'}
    ],
  },
  showAllCarsCatalog: {
    id: 'showAllCarsCatalog',
    message: `Perfecto, aquí tienes todos nuestros coches. ${CHAT_STAYS}`,
    navigateTo: catalogSearchHref(),
    options: [
        {label: '¿Buscas algo específico?', nextStepId: 'buyCar_askPreferences'},
        {label: 'Volver', nextStepId: 'buyCar_start'}
    ],
  },
  askAboutElectricFeatures: {
    id: 'askAboutElectricFeatures',
    message: 'La autonomía y la carga dependen del modelo, y están en la ficha de cada coche. ¿Qué modelo te interesa?',
    isUserInput: true,
    inputPlaceholder: 'Ej: Tesla Model 3...',
    validation: required("Escribe el modelo que te interesa."),
    action: async (input) => {
      const found = await readCatalogSearch(input);
      const searchUnderstood = Object.keys(found).length > 0;
      return { searchQuery: input, searchUnderstood, catalogSearch: searchUnderstood ? found : { fuel: "Eléctrico" } };
    },
    nextStepIdAfterInput: 'provideSpecificModelInfo',
  },
  provideSpecificModelInfo: {
    id: 'provideSpecificModelInfo',
    message: ({ searchQuery, searchUnderstood, catalogSearch }) =>
      searchUnderstood
        ? `Te enseño en el catálogo los coches con estos filtros: ${describeCatalogSearch(catalogSearch)}. Abre la ficha de un coche para ver su autonomía y su carga. ${CHAT_STAYS}`
        : `No he reconocido ningún modelo en «${searchQuery}», así que te enseño todos los eléctricos. ${CHAT_STAYS}`,
    navigateTo: (userData) => catalogSearchHref(userData.catalogSearch),
    options: [ {label: 'Gracias', nextStepId: 'start'}, {label: 'Buscar otro', nextStepId: 'askAboutElectricFeatures'} ],
  },
};
