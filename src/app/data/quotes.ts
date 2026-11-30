import type { Language } from "../i18n";

export interface HeroQuote {
	id: string;
	author: string;
	source?: string;
	text: Record<Language, string>;
}

/**
 * Curated rotating philosophy & iconic anime reflections shown in the Pond hero.
 * Edit, add, or reorder entries freely without touching UI components.
 */
export const HERO_QUOTES: HeroQuote[] = [
	{
		id: "jung-unconscious",
		author: "Carl Jung",
		text: {
			en: "Until you make the unconscious conscious, it will direct your life and you will call it fate.",
			es: "Hasta que lo inconsciente no se haga consciente, seguirá dirigiendo tu vida y tú lo llamarás destino.",
			pt: "Até você tornar o inconsciente consciente, ele dirigirá sua vida e você o chamará de destino.",
		},
	},
	{
		id: "zoro-pirates",
		author: "Roronoa Zoro",
		source: "One Piece",
		text: {
			en: "We're not playing pirates here.",
			es: "No estamos jugando a ser piratas.",
			pt: "Não estamos brincando de ser piratas.",
		},
	},
	{
		id: "l-risking-life",
		author: "L Lawliet",
		source: "Death Note",
		text: {
			en: "Risking your life and doing something that could easily rob you of it are exact opposites.",
			es: "Arriesgar la vida y hacer algo que fácilmente te la quite son cosas completamente opuestas.",
			pt: "Arriscar a vida e fazer algo que pode tirá-la facilmente são coisas opostas.",
		},
	},
	{
		id: "marcus-be-one",
		author: "Marco Aurelio",
		source: "Meditations",
		text: {
			en: "Waste no more time arguing about what a good man should be. Be one.",
			es: "No pierdas más tiempo discutiendo cómo debe ser un buen hombre. Sé uno.",
			pt: "Não perca mais tempo discutindo como deve ser um bom homem. Seja um.",
		},
	},
	{
		id: "hiriluk-forgotten",
		author: "Dr. Hiriluk",
		source: "One Piece",
		text: {
			en: "When does a man die? Not when a bullet pierces his heart... but when he is forgotten.",
			es: "¿Cuándo muere un hombre? No cuando una bala atraviesa su corazón... sino cuando es olvidado.",
			pt: "Quando um homem morre? Não quando uma bala atravessa seu coração... mas quando é esquecido.",
		},
	},
	{
		id: "frankl-space",
		author: "Viktor Frankl",
		text: {
			en: "Between stimulus and response there is a space. In that space lies our power to choose our response.",
			es: "Entre el estímulo y la respuesta hay un espacio; en ese espacio vive nuestra libertad.",
			pt: "Entre o estímulo e a resposta há um espaço; nesse espaço vive a nossa liberdade.",
		},
	},
	{
		id: "musashi-within",
		author: "Miyamoto Musashi",
		text: {
			en: "There is nothing outside of yourself that can ever enable you to get better, stronger, or wiser. Everything is within.",
			es: "No hay nada fuera de ti que te vuelva mejor, más fuerte o más sabio; todo está dentro.",
			pt: "Não há nada fora de você que o torne melhor, mais forte ou mais sábio; tudo está dentro.",
		},
	},
	{
		id: "seneca-time",
		author: "Seneca",
		text: {
			en: "It is not that we have a short time to live, but that we waste a great deal of it.",
			es: "No es que tengamos poco tiempo; es que perdemos mucho sin darnos cuenta.",
			pt: "Não é que tenhamos pouco tempo; é que desperdiçamos muito dele.",
		},
	},
];
