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
		id: "itachi-reality",
		author: "Itachi Uchiha",
		source: "Naruto Shippuden",
		text: {
			en: "People live their lives bound by what they accept as correct and true. That is how they define reality.",
			es: "La gente vive atada a lo que acepta como correcto y verdadero; a eso lo llaman realidad.",
			pt: "As pessoas vivem presas ao que aceitam como correto e verdadeiro; é assim que definem a realidade.",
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
		id: "erwin-sacrifice",
		author: "Erwin Smith",
		source: "Attack on Titan",
		text: {
			en: "Someone who cannot sacrifice anything cannot change anything.",
			es: "Quien no es capaz de abandonar nada, tampoco es capaz de cambiar nada.",
			pt: "Quem não é capaz de sacrificar nada também não é capaz de mudar nada.",
		},
	},
	{
		id: "thorfinn-enemies",
		author: "Thorfinn",
		source: "Vinland Saga",
		text: {
			en: "You have no enemies. Nobody has any enemies.",
			es: "No tienes enemigos. Nadie tiene enemigos en este mundo.",
			pt: "Você não tem inimigos. Ninguém tem inimigos neste mundo.",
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
		id: "spike-alive",
		author: "Spike Spiegel",
		source: "Cowboy Bebop",
		text: {
			en: "I'm not going there to die. I'm going to find out if I'm really alive.",
			es: "No voy a morir. Solo voy a averiguar si realmente estoy vivo.",
			pt: "Não vou morrer. Só vou descobrir se estou realmente vivo.",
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
		id: "pain-understand",
		author: "Nagato / Pain",
		source: "Naruto Shippuden",
		text: {
			en: "If you don't share someone's pain, you can never truly understand them.",
			es: "Si no compartes el dolor de alguien, nunca podrás entenderlo de verdad.",
			pt: "Se você não compartilha a dor de alguém, nunca poderá compreendê-lo de verdade.",
		},
	},
	{
		id: "nietzsche-why",
		author: "Friedrich Nietzsche",
		text: {
			en: "He who has a why to live can bear almost any how.",
			es: "Quien tiene un porqué para vivir puede soportar casi cualquier cómo.",
			pt: "Quem tem um porquê para viver pode suportar quase qualquer como.",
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
	{
		id: "dostoevsky-meaning",
		author: "Fyodor Dostoevsky",
		text: {
			en: "The mystery of human existence lies not in just staying alive, but in finding something to live for.",
			es: "El misterio de la existencia no consiste solo en vivir, sino en saber para qué se vive.",
			pt: "O mistério da existência humana não está apenas em viver, mas em saber para que viver.",
		},
	},
	{
		id: "bruce-water",
		author: "Bruce Lee",
		text: {
			en: "Empty your mind, be formless, shapeless — like water.",
			es: "Vacía tu mente, sé amorfo, moldeable, como el agua.",
			pt: "Esvazie sua mente, seja amorfo, moldável, como a água.",
		},
	},
];
