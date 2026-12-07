import type { Language } from "../i18n";

export interface HeroQuote {
	id: string;
	author?: string;
	source?: string;
	text: Record<Language, string>;
}

/**
 * Curated rotating engineering, philosophy & iconic reflections shown in the Pond hero.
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
		id: "fowler-humans",
		author: "Martin Fowler",
		source: "Refactoring",
		text: {
			en: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
			es: "Cualquiera puede escribir código que una máquina entienda. Los buenos programadores escriben código que entienden las personas.",
			pt: "Qualquer um pode escrever código que um computador entenda. Bons programadores escrevem código que humanos entendem.",
		},
	},
	{
		id: "torvalds-data",
		author: "Linus Torvalds",
		text: {
			en: "Bad programmers worry about the code. Good programmers worry about data structures and their relationships.",
			es: "Los malos programadores se preocupan por el código. Los buenos se preocupan por las estructuras de datos y sus relaciones.",
			pt: "Maus programadores se preocupam com o código. Bons programadores se preocupam com as estruturas de dados e suas relações.",
		},
	},
	{
		id: "lamport-writing",
		author: "Leslie Lamport",
		text: {
			en: "If you're thinking without writing, you only think you're thinking.",
			es: "Si estás pensando sin escribirlo, solo crees que estás pensando.",
			pt: "Se você está pensando sem escrever, apenas acha que está pensando.",
		},
	},
	{
		id: "pike-clear",
		author: "Rob Pike",
		text: {
			en: "Clear is better than clever.",
			es: "Lo claro es mejor que lo ingenioso.",
			pt: "Claro é melhor do que engenhoso.",
		},
	},
	{
		id: "aurelius-way",
		author: "Marcus Aurelius",
		source: "Meditations",
		text: {
			en: "The impediment to action advances action. What stands in the way becomes the way.",
			es: "El obstáculo a la acción impulsa la acción. Lo que se interpone en el camino se convierte en el camino.",
			pt: "O obstáculo à ação impulsiona a ação. O que fica no caminho torna-se o caminho.",
		},
	},
	{
		id: "seneca-luck",
		author: "Seneca",
		text: {
			en: "Luck is what happens when preparation meets opportunity.",
			es: "La suerte es lo que ocurre cuando la preparación se encuentra con la oportunidad.",
			pt: "A sorte é o que acontece quando a preparação encontra a oportunidade.",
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
		id: "reality-perception",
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
		id: "schopenhauer-target",
		author: "Arthur Schopenhauer",
		text: {
			en: "Talent hits a target no one else can hit; genius hits a target no one else can see.",
			es: "El talento acierta un blanco que nadie más puede alcanzar; el genio acierta un blanco que nadie más puede ver.",
			pt: "O talento acerta um alvo que ninguém mais alcança; o gênio acerta um alvo que ninguém mais vê.",
		},
	},
];
