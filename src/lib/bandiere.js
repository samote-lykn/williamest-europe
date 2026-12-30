// Le stesse bandierine di LYKN Italia.
// bandierine disegnate a mano: le emoji delle bandiere su Windows si vedono come lettere
const FL = '<path d="M2 3.200C10 2.700 20 3.300 28 2.900c.3 5.300.2 9.700 0 14.200-9 .3-17-.2-26 .1C1.700 12.500 1.800 8 2 3.200Z"';
const FLAGS = {
  it: `${FL} fill="#fff"/><path d="M2 3.200c3-.2 6-.2 8.800-.1-.2 4.700-.1 9.400.1 14.100-3 0-6 .1-8.900 0C1.700 12.500 1.800 8 2 3.200Z" fill="#3fa36b"/><path d="M19.200 3.100c3-.1 6 0 8.800-.2.3 5.300.2 9.700 0 14.200-3 .1-6 0-8.900-.1.200-4.600.2-9.300.1-13.900Z" fill="#e5535a"/>`,
  en: `${FL} fill="#4a78c4"/><path d="M2.500 3.500 27.500 16.800M27.500 3.300 2.500 16.900" stroke="#fff" stroke-width="3.600"/><path d="M2.500 3.500 27.500 16.800M27.500 3.300 2.500 16.900" stroke="#e5535a" stroke-width="1.300"/><path d="M15 3v14M2 10.100h26" stroke="#fff" stroke-width="6"/><path d="M15.100 3v14M2 10h26" stroke="#e5535a" stroke-width="3.200"/>`,
};
export const flag = (lang) => `<svg class="bandiera" viewBox="0 0 30 20" width="27" height="18" aria-hidden="true" focusable="false">${FLAGS[lang]}${FL} fill="none" stroke="#43374d" stroke-width="1.900" stroke-linejoin="round"/></svg>`;
