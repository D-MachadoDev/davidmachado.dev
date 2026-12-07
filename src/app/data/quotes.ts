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
		id: "dijkstra-simplicity",
		author: "Edsger W. Dijkstra",
		text: {
			en: "Simplicity is prerequisite for reliability.",
			es: "La simplicidad es un requisito previo para la fiabilidad.",
			pt: "A simplicidade é um pré-requisito para a confiabilidade.",
		},
	},
	{
		id: "feynman-fool",
		author: "Richard Feynman",
		text: {
			en: "The first principle is that you must not fool yourself — and you are the easiest person to fool.",
			es: "El primer principio es no engañarte a ti mismo, y tú eres la persona más fácil de engañar.",
			pt: "O primeiro princípio é não enganar a si mesmo — e você é a pessoa mais fácil de enganar.",
		},
	},
	{
		id: "gall-complex-systems",
		author: "John Gall",
		source: "Systemantics",
		text: {
			en: "A complex system that works is invariably found to have evolved from a simple system that worked.",
			es: "Todo sistema complejo que funciona nació inevitablemente de un sistema simple que ya funcionaba.",
			pt: "Todo sistema complexo que funciona evoluiu invariavelmente de um sistema simples que já funcionava.",
		},
	},
	{
		id: "hoare-design",
		author: "Tony Hoare",
		text: {
			en: "Make a design so simple there are obviously no deficiencies, rather than so complicated there are no obvious deficiencies.",
			es: "Haz un diseño tan simple que no tenga fallos evidentes, en lugar de uno tan complejo que los oculte.",
			pt: "Faça um design tão simples que não tenha falhas óbvias, em vez de um tão complexo que as esconda.",
		},
	},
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
		id: "dostoevsky-meaning",
		author: "Fyodor Dostoevsky",
		text: {
			en: "The mystery of human existence lies not in just staying alive, but in finding something to live for.",
			es: "El misterio de la existencia no consiste solo en vivir, sino en saber para qué se vive.",
			pt: "O mistério da existência humana não está apenas em viver, mas em saber para que viver.",
		},
	},
	{
		id: "camus-summer",
		author: "Albert Camus",
		text: {
			en: "In the midst of winter, I found there was, within me, an invincible summer.",
			es: "En medio del invierno descubrí que había, dentro de mí, un verano invencible.",
			pt: "No meio do inverno, descobri que havia dentro de mim um verão invencível.",
		},
	},
	{
		id: "schopenhauer-target",
		author: "Arthur Schopenhauer",
		text: {
			en: "Talent hits a target no one else can hit; genius hits a target no one else can see.",
			es: "El talento acierta un blanco que nadie más puede alcanzar; el genio acierta un blanco que nadie más puede ver.",
			pt: "O talento acerta um alvo que ninguém mais alcança; o gênio acerta um alvo que ninguém mais vê.",
		},
	},
];
