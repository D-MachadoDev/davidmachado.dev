import type { Language } from "../i18n";

export type ProjectStatus = "open_source" | "private" | "case_study";

export interface ProjectEvidence {
	value: string;
	label: Record<Language, string>;
}

export interface ProjectShowcaseView {
	src: string;
	url?: string;
	chromeLabel?: string;
	theme?: "dark" | "light";
	/** Optional CSS object-position (e.g. "50% 68%") and scale for sparse whitespace captures. */
	focalPoint?: string;
	focalScale?: number;
	alt: Record<Language, string>;
	caption: Record<Language, string>;
}

export interface ProjectFeatureHighlightCard {
	eyebrow: Record<Language, string>;
	badge: string;
	title: Record<Language, string>;
	items: Record<Language, string[]>;
}

export interface ProjectShowcaseFeature {
	id: string;
	layout: "stacked" | "perspective" | "closeup";
	eyebrow: Record<Language, string>;
	title: Record<Language, string>;
	description: Record<Language, string>;
	views: ProjectShowcaseView[];
	card?: ProjectFeatureHighlightCard;
}

export interface ProjectAboutNote {
	topic: Record<Language, string>;
	text: Record<Language, string>;
	order?: number;
}

export interface Project {
	id: string;
	title: string;
	category: string;
	role: string;
	summary: Record<Language, string>;
	description: Record<Language, string>;
	architectureHighlights: Record<Language, string[]>;
	indexHighlight?: number;
	aboutNote?: ProjectAboutNote;
	evidence: ProjectEvidence[];
	tags: string[];
	link?: string;
	github?: string;
	license?: string;
	previewVideo?: string;
	previewPoster?: string;
	walkthrough?: {
		src: string;
		poster: string;
		captions: Record<Language, string>;
		caption: Record<Language, string>;
		evidenceLabel: Record<Language, string>;
		evidenceHref: string;
	};
	showcase?: ProjectShowcaseView[];
	featureShowcases?: ProjectShowcaseFeature[];
	year: string;
	accent: string;
	status: ProjectStatus;
	inConstruction?: boolean;
	timeline?: Record<Language, string>;
	architectureBadge: string;
}

/**
 * Featured work is limited to artifacts that can be inspected or explained
 * today. Every entry states where the evidence lives: a public repository or
 * a private case study. Avoid delivery dates, adoption metrics, or stack
 * claims that the available evidence cannot back up.
 */
export const projects: Project[] = [
	{
		id: "zentric",
		walkthrough: {
			src: "/videos/zentric-walkthrough.mp4",
			poster: "/videos/zentric-walkthrough-poster.webp",
			captions: {
				en: "/videos/zentric-walkthrough-en.vtt",
				es: "/videos/zentric-walkthrough-es.vtt",
				pt: "/videos/zentric-walkthrough-pt.vtt",
			},
			caption: {
				en: "From category to product: filter Audio, inspect variants and availability, then read a review. Recorded in the live demo with demonstration data. Click sounds only, no speech.",
				es: "De la categoría al producto: filtrar Audio, consultar variantes y disponibilidad y leer una reseña. Grabado en la demo con datos de demostración. Sonidos de clic, sin voz.",
				pt: "Da categoria ao produto: filtrar Áudio, consultar variantes e disponibilidade e ler uma avaliação. Gravado na demo com dados de demonstração. Sons de clique, sem voz.",
			},
			evidenceLabel: {
				en: "Inspect the last-unit concurrency test",
				es: "Ver la prueba de compras simultáneas por la última unidad",
				pt: "Ver o teste de compras simultâneas da última unidade",
			},
			evidenceHref: "https://github.com/D-MachadoDev/Zentric/blob/main/backend/Zentric.Tests/E2E/PostgresConcurrencyE2ETests.cs",
		},
		previewVideo: "/videos/zentric-preview.mp4",
		previewPoster: "/videos/zentric-poster.webp",
		title: "Zentric — One cart, many stores",
		category: "Marketplace",
		role: "Developer",
		summary: {
			en: "Order from several stores in one checkout. Each seller sees their part of the order and manages their own inventory and deliveries.",
			es: "Un solo pedido reúne productos de varias tiendas. Cada vendedor recibe su parte y gestiona su inventario y sus entregas.",
			pt: "Um único pedido reúne produtos de várias lojas. Cada lojista recebe a sua parte e gerencia o estoque e as entregas.",
		},
		description: {
			en: "One purchase, several stores, and stock that must stay correct. Zentric brings products into a shared cart, reserves units for 15 minutes, and splits the order by seller. The challenge sits behind the interface: preventing two buyers from claiming the last unit. The repository includes a PostgreSQL test for that case; the walkthrough shows product discovery and comparison with demonstration data.",
			es: "Una compra, varias tiendas y un inventario que debe mantenerse correcto. Zentric reúne los productos en un carrito, reserva unidades durante 15 minutos y separa el pedido por vendedor. El reto está detrás de la interfaz: evitar que dos compradores se queden con la última unidad. El repositorio incluye una prueba con PostgreSQL para ese caso; el recorrido muestra la experiencia de búsqueda y comparación con datos de demostración.",
			pt: "Uma compra, várias lojas e um estoque que precisa permanecer correto. O Zentric reúne produtos em um carrinho, reserva unidades por 15 minutos e separa o pedido por lojista. O desafio está por trás da interface: impedir que dois compradores fiquem com a última unidade. O repositório inclui um teste com PostgreSQL para esse caso; o vídeo mostra a descoberta e a comparação de produtos com dados de demonstração.",
		},
		architectureHighlights: {
			en: [
				"Reserve stock during checkout so the order has a defined payment window.",
				"Split an order by seller so each store can manage its own delivery.",
				"Keep order rules separate from database and interface code so they can be tested independently.",
			],
			es: [
				"Reservar inventario durante la compra para dar al pedido un plazo de pago definido.",
				"Separar el pedido por vendedor para que cada comercio gestione su entrega.",
				"Separar las reglas de pedidos de la base de datos y la interfaz para probarlas por separado.",
			],
			pt: [
				"Reservar estoque durante a compra para definir um prazo de pagamento.",
				"Separar o pedido por vendedor para cada loja gerenciar sua entrega.",
				"Separar as regras dos pedidos do banco de dados e da interface para testá-las de forma independente.",
			],
		},
		aboutNote: {
			order: 3,
			topic: { en: "Inventory", es: "Inventario", pt: "Estoque" },
			text: {
				en: "Stock is reserved for 15 minutes so the shopper has time to pay.",
				es: "La tienda reserva las unidades durante 15 minutos para que el comprador tenga tiempo de pagar.",
				pt: "A loja reserva os itens por 15 minutos para que o comprador tenha tempo de pagar.",
			},
		},
		evidence: [
			{ value: "GitHub", label: {
				en: "public source code",
				es: "código público",
				pt: "código público",
			} },
			{ value: "Demo", label: {
				en: "linked application",
				es: "aplicación enlazada",
				pt: "aplicativo vinculado",
			} },
			{ value: "Screens", label: {
				en: "purchase walkthrough",
				es: "recorrido de compra",
				pt: "fluxo de compra",
			} },
		],
		tags: [".NET", "C#", "React 19", "TypeScript", "PostgreSQL", "Docker", "Nginx", "CI/CD"],
		link: "https://zentric.me/buyer",
		github: "https://github.com/D-MachadoDev/Zentric",
		license: "MIT",
		showcase: [
			{
				src: "/images/zentric/catalog-dark-current.webp",
				url: "zentric.me/buyer",
				theme: "dark",
				alt: {
					en: "Dark storefront with featured products and category filters",
					es: "Vitrina oscura con productos destacados y filtros de categoría",
					pt: "Vitrine escura com destaques e filtros de categoria",
				},
				caption: {
					en: "Dark storefront with featured products and category filters",
					es: "Vitrina oscura con productos destacados y filtros de categoría",
					pt: "Vitrine escura com destaques e filtros de categoria",
				},
			},
			{
				src: "/images/zentric/audio-filter-current.webp",
				url: "zentric.me/buyer?cat=audio",
				theme: "dark",
				alt: {
					en: "Audio filter narrows the catalog to two products with prices and ratings",
					es: "El filtro Audio reduce el catálogo a dos productos con precios y calificaciones",
					pt: "O filtro Áudio reduz o catálogo a dois produtos com preços e avaliações",
				},
				caption: {
					en: "Audio filter narrows the catalog to two products with prices and ratings",
					es: "El filtro Audio reduce el catálogo a dos productos con precios y calificaciones",
					pt: "O filtro Áudio reduz o catálogo a dois produtos com preços e avaliações",
				},
			},
			{
				src: "/images/zentric/product-dark-current.webp",
				url: "zentric.me/buyer/catalog/33333333-3333-4333-8333-333333333302",
				theme: "dark",
				alt: {
					en: "Sony product detail with variant selection and stock availability",
					es: "Ficha Sony con selección de variante y disponibilidad",
					pt: "Página Sony com seleção de variante e disponibilidade",
				},
				caption: {
					en: "Sony product detail with variant selection and stock availability",
					es: "Ficha Sony con selección de variante y disponibilidad",
					pt: "Página Sony com seleção de variante e disponibilidade",
				},
			},
			{
				src: "/images/zentric/zentric-dark.webp",
				url: "zentric.me/buyer",
				theme: "dark",
				alt: {
					en: "Zentric storefront in dark mode featuring Smart TV 65 OLED, gift card, specialty coffee, and category filters",
					es: "Vitrina de Zentric en modo oscuro con Smart TV 65 OLED, tarjeta de regalo, café especial y filtros de categoría",
					pt: "Vitrine do Zentric em modo escuro com Smart TV 65 OLED, cartão-presente, café especial e filtros de categoria",
				},
				caption: {
					en: "Featured storefront and category filters in dark mode",
					es: "Destacados y categorías principales en modo oscuro",
					pt: "Destaques e categorias principais em modo escuro",
				},
			},
			{
				src: "/images/zentric/zentric-cart.webp",
				url: "zentric.me/buyer/cart",
				theme: "dark",
				alt: {
					en: "Zentric purchase order cart with MacBook Pro, Sony WH-1000XM5, COP totals, and 15-minute stock lock",
					es: "Orden de compra en Zentric con MacBook Pro, Sony WH-1000XM5, totales en COP y reserva de 15 minutos",
					pt: "Pedido de compra no Zentric com MacBook Pro, Sony WH-1000XM5, totais em COP e reserva de 15 minutos",
				},
				caption: {
					en: "Transactional Cart & 15-Minute Warehouse Reservation",
					es: "Carrito y reserva temporal de inventario",
					pt: "Carrinho Transacional e Reserva de Estoque por 15 Minutos",
				},
			},
			{
				src: "/images/zentric/zentric-grid.webp",
				url: "zentric.me/buyer",
				theme: "light",
				alt: {
					en: "Zentric product catalog grid in light mode with mountain bike, MacBook Pro 16, Sony WH-1000XM5 headphones, Smart TV 65 OLED, COP prices, and pagination",
					es: "Grilla de productos de Zentric en modo claro con bicicleta MTB, MacBook Pro 16, audífonos Sony WH-1000XM5, Smart TV 65 OLED, precios en COP y paginación",
					pt: "Grade de produtos do Zentric em modo claro com bicicleta MTB, MacBook Pro 16, fones Sony WH-1000XM5, Smart TV 65 OLED, preços em COP e paginação",
				},
				caption: {
					en: "Catalog grid with COP pricing, ratings, and pagination",
					es: "Grilla de catálogo con precios en COP, calificaciones y paginación",
					pt: "Grade de catálogo com preços em COP, avaliações e paginação",
				},
			},
			{
				src: "/images/zentric/zentric-product.webp",
				url: "zentric.me/buyer/catalog/$productId",
				theme: "light",
				alt: {
					en: "Zentric product detail page for a 29-inch aluminum mountain bike with variant selector, availability, and specifications",
					es: "Ficha de producto en Zentric para una bicicleta MTB de 29 pulgadas con selector de variantes, disponibilidad y especificaciones",
					pt: "Página de produto no Zentric para uma bicicleta MTB de 29 polegadas com seletor de variantes, disponibilidade e especificações",
				},
				caption: {
					en: "Product detail with variant selector, stock status, and specs",
					es: "Ficha de producto con variantes, disponibilidad y especificaciones",
					pt: "Página de produto com variantes, disponibilidade e especificações",
				},
			},
			{
				src: "/images/zentric/zentric-tech-dark.webp",
				url: "zentric.me/buyer",
				theme: "light",
				alt: {
					en: "Zentric light theme storefront featuring specialty coffee, running shoes, robot vacuum, MacBook Pro 16, adjustable dumbbells, and category counts",
					es: "Vitrina clara de Zentric con café especial, tenis running, aspiradora robot, MacBook Pro 16, mancuernas ajustables y conteo por categoría",
					pt: "Vitrine clara do Zentric com café especial, tênis running, aspirador robô, MacBook Pro 16, halteres ajustáveis e contagem por categoria",
				},
				caption: {
					en: "Adaptive light theme storefront and category counts",
					es: "Vitrina en tema claro y conteo por categoría",
					pt: "Vitrine em tema claro e contagem por categoria",
				},
			},
		],
		featureShowcases: [
			{
				id: "storefront-catalog",
				layout: "stacked",
				eyebrow: {
					en: "Finding a product",
					es: "Encontrar un producto",
					pt: "Encontrar um produto",
				},
				title: {
					en: "Browse stores and compare products",
					es: "Explorar comercios y comparar productos",
					pt: "Explorar lojas e comparar produtos",
				},
				description: {
					en: "The catalog brings search, product categories, and prices together. Product pages show variants and stock before a shopper adds an item to the cart.",
					es: "El catálogo reúne búsqueda, categorías y precios. La ficha muestra variantes y existencias antes de agregar un producto al carrito.",
					pt: "O catálogo reúne busca, categorias e preços. A página do produto mostra variantes e estoque antes de adicionar um item ao carrinho.",
				},
				views: [
					{
						src: "/images/zentric/zentric-tech-dark.webp",
						url: "zentric.me/buyer",
						theme: "light",
						alt: {
							en: "Zentric light theme featured storefront",
							es: "Vitrina clara de destacados en Zentric",
							pt: "Vitrine clara de destaques no Zentric",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/zentric/zentric-grid.webp",
						url: "zentric.me/buyer",
						theme: "light",
						alt: {
							en: "Zentric catalog product grid with COP prices and pagination",
							es: "Grilla de productos del catálogo con precios en COP y paginación",
							pt: "Grade de produtos do catálogo com preços em COP e paginação",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/zentric/zentric-dark.webp",
						url: "zentric.me/buyer (dark)",
						theme: "dark",
						alt: {
							en: "Zentric dark theme featured storefront",
							es: "Vitrina oscura de destacados en Zentric",
							pt: "Vitrine escura de destaques no Zentric",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "checkout-reservation",
				layout: "perspective",
				eyebrow: {
					en: "Placing an order",
					es: "Hacer un pedido",
					pt: "Fazer um pedido",
				},
				title: {
					en: "Review the cart before confirming",
					es: "Revisar el carrito antes de confirmar",
					pt: "Revisar o carrinho antes de confirmar",
				},
				description: {
					en: "The order summary groups selected products and shows the total in Colombian pesos. A temporary stock reservation gives checkout a defined payment window.",
					es: "El resumen reúne los productos elegidos y muestra el total en pesos colombianos. Una reserva temporal de inventario define el plazo para completar el pago.",
					pt: "O resumo reúne os produtos escolhidos e mostra o total em pesos colombianos. Uma reserva temporária de estoque define o prazo para concluir o pagamento.",
				},
				views: [
					{
						src: "/images/zentric/zentric-cart.webp",
						url: "zentric.me/buyer/cart",
						theme: "dark",
						alt: {
							en: "Zentric checkout order summary with COP totals and 15-minute lock",
							es: "Resumen de orden en Zentric con totales en COP y reserva de 15 minutos",
							pt: "Resumo de pedido no Zentric com totais em COP e reserva de 15 minutos",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "product-detail",
				layout: "closeup",
				eyebrow: {
					en: "Product detail",
					es: "Ficha de producto",
					pt: "Página de produto",
				},
				title: {
					en: "Variants and availability before adding to cart",
					es: "Variantes y disponibilidad antes de agregar al carrito",
					pt: "Variantes e disponibilidade antes de adicionar ao carrinho",
				},
				description: {
					en: "Product pages display variants, availability, and technical specifications before adding an item to the cart.",
					es: "Las fichas de producto muestran variantes, disponibilidad y especificaciones técnicas antes de agregar un artículo al carrito.",
					pt: "As páginas de produto exibem variantes, disponibilidade e especificações técnicas antes de adicionar um item ao carrinho.",
				},
				views: [
					{
						src: "/images/zentric/zentric-product.webp",
						url: "zentric.me/buyer/catalog/$productId",
						theme: "light",
						alt: {
							en: "Zentric product detail view with variant selector and stock availability",
							es: "Ficha técnica de producto con selector de variantes y disponibilidad en Zentric",
							pt: "Página de produto com seletor de variantes e disponibilidade no Zentric",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
		],
		year: "2026",
		accent: "#3B82F6",
		status: "open_source",
		architectureBadge: "Hexagonal · .NET 10 + React 19",
	},
	{
		id: "faroo",
		previewVideo: "/videos/faroo-preview.mp4",
		previewPoster: "/videos/faroo-poster.webp",
		title: "Faroo — Rental Control & Reconciliation",
		category: "Rental management",
		role: "Developer",
		summary: {
			en: "Owners can list rental properties, schedule rent charges and see what each tenant still owes after a partial payment.",
			es: "Los propietarios pueden publicar inmuebles en arriendo, programar cobros y ver cuánto queda por pagar después de cada abono.",
			pt: "Proprietários podem anunciar imóveis para alugar, programar cobranças e conferir o saldo de cada contrato após um pagamento parcial.",
		},
		description: {
			en: "A rent charge can have several payments. I built a dashboard that shows charges, payments and receipts together so the owner can check the outstanding balance. People looking for a home can browse listings in the public directory.",
			es: "Un cobro de arriendo puede pagarse en varios abonos. Construí un panel que reúne cobros, abonos y comprobantes por contrato para que el propietario pueda revisar el saldo. Quien busca vivienda puede consultar los inmuebles en el directorio público.",
			pt: "Uma cobrança de aluguel pode ser paga em várias parcelas. Criei um painel que reúne cobranças, pagamentos e comprovantes por contrato para que o proprietário confira o saldo. Quem procura um imóvel pode consultar os anúncios no diretório público.",
		},
		architectureHighlights: {
			en: [
				"Separate scheduled charges from recorded payments so outstanding balances remain visible.",
				"Attach payment receipts to the rental workflow for owner review.",
				"Keep rental rules separate from storage and scheduled jobs so they can be tested independently.",
			],
			es: [
				"Separar los cobros programados de los pagos registrados para ver los saldos pendientes.",
				"Adjuntar comprobantes al seguimiento del arriendo para que el propietario los revise.",
				"Separar las reglas de arriendo del almacenamiento y los procesos programados para probarlas por separado.",
			],
			pt: [
				"Separar cobranças programadas dos pagamentos registrados para mostrar os saldos pendentes.",
				"Anexar comprovantes ao acompanhamento do aluguel para revisão do proprietário.",
				"Separar as regras de aluguel do armazenamento e das tarefas agendadas para testá-las de forma independente.",
			],
		},
		aboutNote: {
			order: 1,
			topic: { en: "Payments", es: "Pagos", pt: "Pagamentos" },
			text: {
				en: "I separated rent charges from partial payments so owners can explain the balance still due.",
				es: "Separé los cobros de los abonos para que el propietario pueda explicar cuánto falta por pagar.",
				pt: "Separei as cobranças dos pagamentos parciais para que o proprietário possa explicar quanto falta pagar.",
			},
		},
		evidence: [
			{ value: "Case study", label: {
				en: "technical decisions",
				es: "decisiones técnicas",
				pt: "decisões técnicas",
			} },
			{ value: "Demo", label: {
				en: "linked application",
				es: "aplicación enlazada",
				pt: "aplicativo vinculado",
			} },
			{ value: "Screens", label: {
				en: "rental walkthrough",
				es: "recorrido de arriendos",
				pt: "fluxo de aluguéis",
			} },
		],
		tags: [".NET 10", "React 19", "TypeScript", "PostgreSQL", "Hangfire", "AWS S3", "Docker"],
		link: "https://faroo.tech/explorar",
		showcase: [
			{
				src: "/images/faroo/faroo-dashboard.webp",
				url: "faroo.tech/dashboard",
				theme: "light",
				alt: {
					en: "Faroo owner dashboard with chromatic arrears traffic light, COP portfolio metrics, and Recharts revenue chart",
					es: "Dashboard de propietario en Faroo con semáforo cromático de mora, cartera y gráfico de recaudo",
					pt: "Painel do proprietário no Faroo com semáforo de inadimplência, carteira e gráfico de receita",
				},
				caption: {
					en: "Owner Dashboard & Chromatic Arrears Traffic Light",
					es: "Cobros vencidos y saldos por contrato",
					pt: "Painel do Proprietário e Semáforo Cromático",
				},
			},
			{
				src: "/images/faroo/faroo-explorar.webp",
				url: "faroo.tech/explorar",
				theme: "light",
				alt: {
					en: "Faroo live public rental directory featuring houses and apartments in Medellín and Envigado",
					es: "Directorio público de arriendos Faroo con casas y apartamentos en Medellín y Envigado",
					pt: "Diretório público de aluguéis Faroo em Medellín e Envigado",
				},
				caption: {
					en: "Public Rental Directory: Medellín & Envigado Homes",
					es: "Vitrina Pública de Arriendos: Medellín y Envigado",
					pt: "Vitrine Pública de Imóveis: Medellín",
				},
			},
			{
				src: "/images/faroo/faroo-explorar-grid.webp",
				url: "faroo.tech/explorar#catalogo",
				theme: "light",
				alt: {
					en: "Faroo rental cards grid displaying COP prices, square meters, amenities, and direct WhatsApp links in Medellín",
					es: "Tarjetas de inmuebles en Medellín en Faroo con canon mensual, m², amenidades y contacto por WhatsApp",
					pt: "Cards de imóveis em Medellín no Faroo com aluguel em COP e contato direto via WhatsApp",
				},
				caption: {
					en: "Verified Medellín Property Cards & Direct WhatsApp Links",
					es: "Inmuebles en Medellín con Contacto Directo WhatsApp",
					pt: "Imóveis em Medellín com Contato Direto",
				},
			},
			{
				src: "/images/faroo/faroo-contracts.webp",
				url: "faroo.tech/contracts",
				theme: "light",
				alt: {
					en: "Faroo lease contracts management with tenant access codes and canon totals",
					es: "Gestión de contratos de arriendo en Faroo con códigos de acceso e importe mensual",
					pt: "Gestão de contratos de aluguel no Faroo com códigos de acesso",
				},
				caption: {
					en: "Rental Contracts & Tenant Access Codes",
					es: "Contratos de arriendo y Códigos de Acceso",
					pt: "Contratos de aluguel e Códigos de Acesso",
				},
			},
			{
				src: "/images/faroo/faroo-charges.webp",
				url: "faroo.tech/charges",
				theme: "light",
				alt: {
					en: "Faroo billing and portfolio simulator showing overdue days, invoiced COP, and payment reconciliation",
					es: "Módulo de cobros y simulador de cartera en Faroo con mora en días y conciliación",
					pt: "Módulo de cobranças e simulador de carteira no Faroo",
				},
				caption: {
					en: "Scheduled Billing & Portfolio Mora Simulator",
					es: "Cobros Programados y Simulador de Cartera",
					pt: "Cobranças Agendadas e Simulador de Carteira",
				},
			},
			{
				src: "/images/faroo/faroo-properties.webp",
				url: "faroo.tech/properties",
				theme: "light",
				alt: {
					en: "Faroo property inventory tracking occupancy rate, maintenance, and public showcase toggles",
					es: "Inventario de propiedades en Faroo con ocupación, mantenimiento y publicación en vitrina",
					pt: "Inventário de imóveis no Faroo com taxa de ocupação",
				},
				caption: {
					en: "Property Inventory & Occupancy Control",
					es: "Inventario de Propiedades y Ocupación",
					pt: "Inventário de Imóveis e Ocupação",
				},
			},
			{
				src: "/images/faroo/faroo-portal.webp",
				url: "faroo.tech/portal/consulta",
				theme: "dark",
				alt: {
					en: "Faroo passwordless tenant portal using national ID and contract code for receipt upload",
					es: "Portal del arrendatario sin contraseña en Faroo usando cédula y código de contrato",
					pt: "Portal do inquilino sem senha no Faroo usando documento e código",
				},
				caption: {
					en: "Passwordless Tenant Portal & Proof Upload",
					es: "Portal de Inquilino Sin Contraseña",
					pt: "Portal do Inquilino Sem Senha",
				},
			},
		],
		featureShowcases: [
			{
				id: "owner-dashboard",
				layout: "stacked",
				eyebrow: {
					en: "Property overview",
					es: "Vista de inmuebles",
					pt: "Visão dos imóveis",
				},
				title: {
					en: "See properties and outstanding balances together",
					es: "Ver inmuebles y saldos pendientes juntos",
					pt: "Ver imóveis e saldos pendentes juntos",
				},
				description: {
					en: "Owners can publish available properties and compare billed amounts with recorded payments. The dashboard highlights accounts that need a closer look.",
					es: "El propietario puede publicar inmuebles disponibles y comparar cobros con pagos registrados. El panel destaca las cuentas que necesitan revisión.",
					pt: "O proprietário pode anunciar imóveis disponíveis e comparar cobranças com pagamentos registrados. O painel destaca as contas que precisam de revisão.",
				},
				views: [
					{
						src: "/images/faroo/faroo-explorar-grid.webp",
						url: "faroo.tech/explorar#catalogo",
						theme: "light",
						alt: {
							en: "Faroo Medellín homes and apartments catalog grid",
							es: "Catálogo de casas y apartamentos en Medellín en Faroo",
							pt: "Catálogo de casas e apartamentos em Medellín no Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/faroo/faroo-explorar.webp",
						url: "faroo.tech/explorar",
						theme: "light",
						alt: {
							en: "Faroo public rental explorer in Medellín",
							es: "Explorador público de arriendos en Medellín en Faroo",
							pt: "Explorador público do Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/faroo/faroo-properties.webp",
						url: "faroo.tech/properties",
						theme: "light",
						alt: {
							en: "Faroo properties occupancy inventory",
							es: "Inventario y ocupación de propiedades en Faroo",
							pt: "Inventário de imóveis no Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/faroo/faroo-dashboard.webp",
						url: "faroo.tech/dashboard",
						theme: "light",
						alt: {
							en: "Faroo owner dashboard and arrears traffic light",
							es: "Dashboard de propietario y semáforo cromático en Faroo",
							pt: "Painel do proprietário no Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "billing-mora",
				layout: "perspective",
				eyebrow: {
					en: "Following up payments",
					es: "Seguimiento de pagos",
					pt: "Acompanhamento de pagamentos",
				},
				title: {
					en: "Review charges and payment receipts",
					es: "Revisar cobros y comprobantes",
					pt: "Revisar cobranças e comprovantes",
				},
				description: {
					en: "The charges screen separates scheduled rent from received payments. Receipts and a date simulator help explain how a balance changes over time.",
					es: "La pantalla separa los cobros programados de los pagos recibidos. Los comprobantes y un simulador de fechas permiten revisar cómo cambia el saldo.",
					pt: "A tela separa cobranças programadas dos pagamentos recebidos. Comprovantes e um simulador de datas permitem revisar como o saldo muda.",
				},
				views: [
					{
						src: "/images/faroo/faroo-charges.webp",
						url: "faroo.tech/charges",
						theme: "light",
						alt: {
							en: "Faroo billing ledger and portfolio simulator",
							es: "Registro de cobros y simulador de cartera en Faroo",
							pt: "Livro de cobranças e simulador no Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "contracts-portal",
				layout: "closeup",
				eyebrow: {
					en: "Landlord and tenant",
					es: "Propietario e inquilino",
					pt: "Proprietário e inquilino",
				},
				title: {
					en: "Keep contracts and receipts accessible",
					es: "Consultar contratos y comprobantes",
					pt: "Consultar contratos e comprovantes",
				},
				description: {
					en: "Owners manage rental contracts in their workspace. Tenants have a separate portal to consult balances, submit payment receipts, and download records.",
					es: "Los propietarios gestionan contratos desde su panel. Los inquilinos tienen un portal separado para consultar saldos, enviar comprobantes y descargar recibos.",
					pt: "Proprietários gerenciam contratos no seu painel. Inquilinos têm um portal separado para consultar saldos, enviar comprovantes e baixar recibos.",
				},
				views: [
					{
						src: "/images/faroo/faroo-contracts.webp",
						url: "faroo.tech/contracts",
						theme: "light",
						alt: {
							en: "Faroo lease contracts management",
							es: "Gestión de contratos de arriendo en Faroo",
							pt: "Contratos de aluguel no Faroo",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/faroo/faroo-portal.webp",
						url: "faroo.tech/portal/consulta",
						theme: "dark",
						alt: {
							en: "Faroo passwordless tenant portal",
							es: "Portal de consulta sin contraseña para arrendatarios",
							pt: "Portal sem senha para inquilinos",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
		],
		year: "2026",
		accent: "#C59B27",
		status: "case_study",
		architectureBadge: "Clean Arch · Hangfire + AWS S3",
	},
	{
		id: "negozio",
		previewVideo: "/videos/negozio-preview.mp4",
		previewPoster: "/videos/negozio-poster.webp",
		title: "NegozioApp — Local Booking & Business Directory",
		category: "Appointment booking",
		role: "Developer",
		summary: {
			en: "Find a local business, choose a service and book an available time. Owners manage appointments and walk-ins on the same calendar. The code is private.",
			es: "Busca un negocio, elige un servicio y reserva una cita. El negocio organiza las citas y las visitas sin reserva en una misma agenda. El código es privado.",
			pt: "Encontre um estabelecimento, escolha um serviço e agende um horário. O negócio organiza os agendamentos e os atendimentos por ordem de chegada na mesma agenda. O código é privado.",
		},
		description: {
			en: "A haircut and a longer treatment need different time slots. I built a booking flow that checks service duration against opening hours. Owners can change services and review the day’s appointments. The demo and screenshots show both sides of the booking process.",
			es: "Un corte de pelo y un tratamiento más largo necesitan tiempos distintos. Diseñé la reserva para mostrar horarios según la duración del servicio y la jornada del negocio. El propietario puede actualizar sus servicios y consultar las citas del día. Las capturas muestran ambos recorridos.",
			pt: "Um corte de cabelo e um tratamento mais longo exigem tempos diferentes. Criei um fluxo de agendamento que considera a duração do serviço e o horário de funcionamento. O proprietário pode atualizar os serviços e consultar os agendamentos do dia. As capturas mostram os dois percursos.",
		},
		architectureHighlights: {
			en: [
				"Calculate available appointments from business hours, service duration, and advance-notice rules.",
				"Use a database uniqueness rule to reject conflicting bookings for the same slot.",
				"Queue confirmation messages separately from the booking request; message delivery depends on the external provider.",
			],
			es: [
				"Calcular citas disponibles según horario del negocio, duración del servicio y antelación mínima.",
				"Impedir que dos personas reserven el mismo turno con una restricción en la base de datos.",
				"Enviar confirmaciones mediante una cola separada de la reserva; la entrega depende del proveedor externo.",
			],
			pt: [
				"Calcular horários disponíveis conforme expediente, duração do serviço e antecedência mínima.",
				"Usar uma regra de unicidade no banco de dados para rejeitar reservas no mesmo horário.",
				"Enviar confirmações por uma fila separada da reserva; a entrega depende do provedor externo.",
			],
		},
		indexHighlight: 1,
		aboutNote: {
			order: 2,
			topic: { en: "Bookings", es: "Reservas", pt: "Agendamentos" },
			text: {
				en: "If two people pick the same time, a database rule prevents both bookings from being confirmed.",
				es: "Si dos personas eligen la misma hora, una regla en la base de datos evita que ambas confirmen el turno.",
				pt: "Se duas pessoas escolherem o mesmo horário, uma regra no banco de dados impede que ambas confirmem o agendamento.",
			},
		},
		evidence: [
			{ value: "Demo", label: {
				en: "linked application",
				es: "aplicación enlazada",
				pt: "aplicativo vinculado",
			} },
			{ value: "Screens", label: {
				en: "booking walkthrough",
				es: "recorrido de reservas",
				pt: "fluxo de agendamento",
			} },
			{ value: "Private", label: {
				en: "source not public",
				es: "código no público",
				pt: "código não público",
			} },
		],
		tags: [
			"React 19",
			"TypeScript",
			"Cloudflare Pages",
			"D1 (SQLite)",
			"R2",
			"Queues",
			"WhatsApp",
		],
		link: "https://temp-auth.react-directoriomvp.pages.dev/",
		showcase: [
			{
				src: "/images/negozio/negozio-dashboard.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/b/dashboard",
				chromeLabel: "negozio /b/dashboard",
				theme: "light",
				alt: {
					en: "Negozio business owner dashboard showing daily bookings KPIs, completed revenue in COP, recent walk-in and booked records, and upcoming appointments",
					es: "Panel administrativo del negocio en Negozio con KPIs de reservas, ingresos del día en COP, servicios recientes y próximos clientes",
					pt: "Painel administrativo do negócio no Negozio com KPIs de agendamentos, faturamento diário em COP, atendimentos recentes e próximos clientes",
				},
				caption: {
					en: "Owner Console: Live KPIs, Revenue & Upcoming Clients",
					es: "Panel del Negocio: Métricas, Ingresos y Próximos Clientes",
					pt: "Painel do Negócio: Métricas, Receita e Próximos Clientes",
				},
			},
			{
				src: "/images/negozio/negozio-slots.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/negocio/lumina-studio",
				chromeLabel: "negozio /negocio/lumina-studio",
				theme: "light",
				alt: {
					en: "Negozio interactive 7-day slot booking calendar and service selector for Lúmina Studio in Medellín",
					es: "Calendario interactivo de reservas a 7 días y catálogo de servicios para Lúmina Studio en Negozio",
					pt: "Calendário interativo de agendamento para 7 dias e serviços para Lúmina Studio no Negozio",
				},
				caption: {
					en: "Real-Time 7-Day Availability & Slot Reservation",
					es: "Disponibilidad a 7 Días y Reserva por Turnos",
					pt: "Disponibilidade de 7 Dias e Reserva por Horários",
				},
			},
			{
				src: "/images/negozio/negozio-bookings.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/b/bookings",
				chromeLabel: "negozio /b/bookings",
				theme: "light",
				alt: {
					en: "Negozio owner booking agenda with 7-day selector, client filter, next appointment highlight, and cancellation actions",
					es: "Agenda de reservas para el negocio en Negozio con selector de 7 días, buscador y gestión de citas",
					pt: "Agenda de agendamentos do negócio no Negozio com seletor de 7 dias, busca e gestão de horários",
				},
				caption: {
					en: "Owner Agenda: 7-Day Booking Schedule & Status Control",
					es: "Agenda del Negocio: Control Diario de Reservas",
					pt: "Agenda do Negócio: Controle Diário de Reservas",
				},
			},
			{
				src: "/images/negozio/negozio-services.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/b/services",
				chromeLabel: "negozio /b/services",
				theme: "light",
				alt: {
					en: "Negozio owner service catalog manager with active toggles, pricing in COP, duration badges, and quick edits",
					es: "Gestión de catálogo de servicios en Negozio con precios en COP, duración y estado de disponibilidad",
					pt: "Gestão de catálogo de serviços no Negozio com preços em COP, duração e estado de disponibilidade",
				},
				caption: {
					en: "Owner Catalog: Service Duration, Pricing & Availability Toggles",
					es: "Catálogo del Negocio: Precios, Duración y Estado",
					pt: "Catálogo do Negócio: Preços, Duração e Status",
				},
			},
			{
				src: "/images/negozio/negozio-search.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/buscar",
				chromeLabel: "negozio /buscar",
				theme: "light",
				alt: {
					en: "Negozio directory search results with local businesses, city and category filters",
					es: "Resultados de búsqueda en Negozio con negocios y filtros por ciudad y categoría",
					pt: "Resultados de busca no Negozio com negócios e filtros por cidade e categoria",
				},
				caption: {
					en: "Multi-Filter Search & Direct WhatsApp / Instagram Links",
					es: "Búsqueda con Filtros y Contacto Directo",
					pt: "Busca com Filtros e Contato Direto",
				},
			},
			{
				src: "/images/negozio/negozio-categories.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/#categorias",
				chromeLabel: "negozio /#categorias",
				theme: "light",
				alt: {
					en: "Negozio category explorer and featured businesses",
					es: "Explorador de categorías y negocios en Negozio",
					pt: "Explorador de categorias e negócios no Negozio",
				},
				caption: {
					en: "Category Explorer & Verified Local Businesses",
					es: "Categorías y negocios destacados",
					pt: "Categorias Especializadas e Negócios Verificados",
				},
			},
			{
				src: "/images/negozio/negozio-auth.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/account/auth",
				chromeLabel: "negozio /account/auth",
				theme: "light",
				alt: {
					en: "Negozio business owner portal login powered by Google OAuth and Web Crypto JWT",
					es: "Acceso al portal de negocios Negozio con Google OAuth y JWT Web Crypto",
					pt: "Login do portal de negócios Negozio com Google OAuth e JWT Web Crypto",
				},
				caption: {
					en: "Owner Onboarding & Google OAuth (HS256 JWT)",
					es: "Acceso del negocio con Google",
					pt: "Acesso de Negócios com Google OAuth (JWT HS256)",
				},
			},
		],
		featureShowcases: [
			{
				id: "directory-discovery",
				layout: "stacked",
				eyebrow: {
					en: "Finding a business",
					es: "Encontrar un negocio",
					pt: "Encontrar um negócio",
				},
				title: {
					en: "Choose a local service",
					es: "Elegir un servicio local",
					pt: "Escolher um serviço local",
				},
				description: {
					en: "Customers search by business name, category, or city, then open a business profile to see its services and booking options.",
					es: "El cliente busca por nombre, categoría o ciudad y abre la ficha del negocio para consultar servicios y opciones de reserva.",
					pt: "O cliente busca por nome, categoria ou cidade e abre o perfil do negócio para consultar serviços e opções de agendamento.",
				},
				views: [
					{
						src: "/images/negozio/negozio-search.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/buscar",
				chromeLabel: "negozio /buscar",
						theme: "light",
						alt: {
							en: "Negozio search and filter grid with businesses",
							es: "Buscador con filtros de ciudad y categoría y negocios",
							pt: "Busca com filtros de cidade e categoria e negócios",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-categories.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/#categorias",
				chromeLabel: "negozio /#categorias",
						theme: "light",
						alt: {
							en: "Negozio categories and featured businesses",
							es: "Categorías y negocios destacados en Negozio",
							pt: "Categorias e negócios em destaque no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-home.webp",
						url: "temp-auth.react-directoriomvp.pages.dev",
						chromeLabel: "negozio.app",
						theme: "light",
						alt: {
							en: "Negozio directory home hero",
							es: "Portada principal de Negozio",
							pt: "Página inicial do Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "slot-booking",
				layout: "perspective",
				eyebrow: {
					en: "Booking a visit",
					es: "Reservar una visita",
					pt: "Agendar uma visita",
				},
				title: {
					en: "Pick a service and an available time",
					es: "Elegir un servicio y un horario disponible",
					pt: "Escolher um serviço e um horário disponível",
				},
				description: {
					en: "The booking flow shows appointment slots based on the business schedule and service duration. The customer chooses a time before confirming the request.",
					es: "El recorrido muestra turnos según el horario del negocio y la duración del servicio. El cliente elige una hora antes de confirmar la solicitud.",
					pt: "O fluxo mostra horários conforme o expediente e a duração do serviço. O cliente escolhe um horário antes de confirmar a solicitação.",
				},
				views: [
					{
						src: "/images/negozio/negozio-slots.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/negocio/lumina-studio",
				chromeLabel: "negozio /negocio/lumina-studio",
						theme: "light",
						alt: {
							en: "Negozio interactive 7-day slot booking view for Lúmina Studio",
							es: "Vista interactiva de reserva de turnos para Lúmina Studio en Negozio",
							pt: "Tela interativa de agendamento para Lúmina Studio no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "serverless-notifications",
				layout: "closeup",
				eyebrow: {
					en: "Running the day",
					es: "Organizar el día",
					pt: "Organizar o dia",
				},
				title: {
					en: "Manage appointments from one workspace",
					es: "Gestionar las citas desde un panel",
					pt: "Gerenciar agendamentos em um painel",
				},
				description: {
					en: "Owners can review appointments, update their service catalog, and record walk-in visits. The screenshots show the daily overview and the separate screens for each task.",
					es: "Los propietarios pueden revisar citas, actualizar servicios y registrar atenciones sin reserva. Las capturas muestran el resumen diario y las pantallas de cada tarea.",
					pt: "Proprietários podem revisar agendamentos, atualizar serviços e registrar atendimentos sem reserva. As capturas mostram o resumo diário e as telas de cada tarefa.",
				},
				views: [
					{
						src: "/images/negozio/negozio-dashboard.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/b/dashboard",
				chromeLabel: "negozio /b/dashboard",
						theme: "light",
						alt: {
							en: "Negozio business owner dashboard with daily KPIs and recent completed services",
							es: "Panel administrativo de Negozio con KPIs del día y servicios completados",
							pt: "Painel administrativo do Negozio com KPIs do dia e serviços concluídos",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-bookings.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/b/bookings",
				chromeLabel: "negozio /b/bookings",
						theme: "light",
						alt: {
							en: "Negozio owner booking schedule management",
							es: "Gestión de agenda de reservas en el panel del negocio",
							pt: "Gestão da agenda de reservas no painel do negócio",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-services.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/b/services",
				chromeLabel: "negozio /b/services",
						theme: "light",
						alt: {
							en: "Negozio service catalog management panel",
							es: "Panel de gestión de catálogo de servicios en Negozio",
							pt: "Painel de gestão do catálogo de serviços no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-auth.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/account/auth",
				chromeLabel: "negozio /account/auth",
						theme: "light",
						alt: {
							en: "Negozio Google OAuth login for business owners",
							es: "Inicio de sesión con Google OAuth para propietarios en Negozio",
							pt: "Login com Google OAuth para proprietários no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
		],
		year: "2026",
		accent: "#4F46E5",
		status: "private",
		architectureBadge: "Serverless · D1 + R2 + Queues",
	},
	{
		id: "chefnutri",
		title: "ChefNutri — Meal planning & culinary science",
		inConstruction: true,
		timeline: {
			en: "MVP in progress",
			es: "MVP en desarrollo",
			pt: "MVP em desenvolvimento",
		},
		category: "Meal planning",
		role: "Developer",
		summary: {
			en: "A local-first meal-planning and culinary science app for Valle de Aburrá (starting in Copacabana): scales recipes, tracks a 23-line integer-COP basket with freshness flags, and guides cooking in a dark cook mode.",
			es: "Aplicación educativa de planificación de comidas y ciencia culinaria para el Valle de Aburrá (base en Copacabana): escala recetas, calcula una canasta de 23 líneas en COP enteros con estado de frescura y guía cada paso en modo cocina oscuro.",
			pt: "Aplicativo educativo de planejamento de refeições e ciência culinária para o Valle de Aburrá (base em Copacabana): escala receitas, calcula uma cesta de 23 linhas em COP inteiros com status de atualização e guia o preparo em modo cozinha escuro.",
		},
		description: {
			en: "Built in local development with Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres, Better Auth, and a lightweight offline service worker that never caches private APIs. Users can start in guest mode and later import local state idempotently into an account. Educational scope only (does not replace clinical nutrition care), with no supermarket scraping, no screenshots published yet, and no public deployment yet.",
			es: "Desarrollado en entorno local con Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres, Better Auth y un service worker ligero offline que nunca guarda APIs privadas. Funciona primero en modo invitado y permite importar el estado local de forma idempotente al crear cuenta. Enfoque estrictamente educativo (no reemplaza valoración nutricional profesional), sin scraping de supermercados, sin capturas publicadas aún y sin despliegue público todavía.",
			pt: "Desenvolvido localmente com Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres, Better Auth e um service worker offline leve que nunca armazena APIs privadas em cache. Funciona primeiro em modo convidado e permite importar o estado local de forma idempotente ao criar conta. Escopo estritamente educativo (não substitui acompanhamento nutricional profissional), sem scraping de supermercados, sem capturas publicadas ainda e sem deploy público por enquanto.",
		},
		architectureHighlights: {
			en: [
				"Guest-first state with v1 migration and corrupt backup, plus optional Better Auth sync via idempotent guest import.",
				"Valle de Aburrá taxonomy (10 municipalities, Copacabana seed) with 23 integer-COP basket lines, freshness/verification flags, and 8 primary sources (ICBF TCAC 2018, Res. 2492/2022, DANE SIPSA, ISSN 2017, flexible adherence, RS3, USDA Retention R6, and ±25% hand-portion estimates).",
				"Explicit consent gating before storing allergy data, versioned consent records, cascading account deletion, dark cook mode with kinetic SVG+Motion guides, and per-store/WhatsApp export.",
			],
			es: [
				"Estado local guest-first con migración v1 y respaldo ante corrupción, más sincronización opcional con Better Auth mediante importación idempotente.",
				"Taxonomía extensible del Valle de Aburrá (10 municipios, semilla en Copacabana) con 23 líneas en COP enteros, estados de frescura y verificación, y 8 fuentes primarias (ICBF TCAC 2018, Res. 2492/2022, DANE SIPSA, ISSN 2017, adherencia flexible, RS3, USDA Retention R6 y estimación sin gramera ±25%).",
				"Consentimiento explícito antes de guardar alergias, registro versionado de consentimientos, borrado de cuenta en cascada, modo cocina oscuro con guías cinéticas SVG+Motion y exportación por tienda/WhatsApp.",
			],
			pt: [
				"Estado local guest-first com migração v1 e backup em caso de corrupção, mais sincronização opcional com Better Auth via importação idempotente.",
				"Taxonomia extensível do Valle de Aburrá (10 municípios, base em Copacabana) com 23 linhas em COP inteiros, status de atualização e verificação, e 8 fontes primárias (ICBF TCAC 2018, Res. 2492/2022, DANE SIPSA, ISSN 2017, adesão flexível, RS3, USDA Retention R6 e estimativa visual ±25%).",
				"Consentimento explícito antes de salvar alergias, registros versionados de consentimento, exclusão de conta em cascata, modo cozinha escuro com guias cinéticos SVG+Motion e exportação por loja/WhatsApp.",
			],
		},
		evidence: [
			{
				value: "Private",
				label: {
					en: "local MVP, not deployed",
					es: "MVP local, sin despliegue",
					pt: "MVP local, sem deploy",
				},
			},
			{
				value: "8",
				label: {
					en: "primary reference sources",
					es: "fuentes primarias trazables",
					pt: "fontes primárias rastreáveis",
				},
			},
			{
				value: "10",
				label: {
					en: "Valle de Aburrá municipalities",
					es: "municipios del Valle de Aburrá",
					pt: "municípios do Valle de Aburrá",
				},
			},
		],
		tags: [
			"Next.js",
			"TypeScript",
			"Drizzle ORM",
			"Neon Postgres",
			"Better Auth",
			"PWA",
			"Motion",
		],
		year: "2026",
		accent: "#F97316",
		status: "private",
		architectureBadge: "Next.js · Neon + Better Auth + PWA",
	},
];

const projectTerms: Record<string, Record<"es" | "pt", string>> = {
	Developer: { es: "Desarrollador", pt: "Desenvolvedor" },
	"Product concept author": { es: "Diseño de producto", pt: "Design de produto" },
	"Rental management": { es: "Arriendos y cobros", pt: "Aluguéis e cobranças" },
	"Appointment booking": { es: "Reserva de citas", pt: "Agendamento de serviços" },
	"Meal planning": { es: "Planificación de comidas", pt: "Planejamento de refeições" },
	"Product concept": { es: "Planificación de comidas", pt: "Planejamento de refeições" },
	Screens: { es: "Capturas", pt: "Telas" },
	"Case study": { es: "Caso de estudio", pt: "Estudo de caso" },
	Private: { es: "Privado", pt: "Privado" },
	Concept: { es: "Concepto", pt: "Conceito" },
	Flow: { es: "Recorrido", pt: "Fluxo" },
	Design: { es: "Diseño", pt: "Design" },
};

export function projectTerm(value: string, language: Language): string {
	return language === "en" ? value : projectTerms[value]?.[language] ?? value;
}
