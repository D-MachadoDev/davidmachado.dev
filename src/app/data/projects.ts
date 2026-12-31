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

export interface ProjectLedgerItem {
	label: Record<Language, string>;
	detail: Record<Language, string>;
	href?: string;
	hrefLabel?: Record<Language, string>;
}

export type ProjectSection =
	| {
			id: string;
			kind: "narrative";
			heading: Record<Language, string>;
			body: Record<Language, string>;
			stage?: {
				view: ProjectShowcaseView;
				aspect?: "16/10" | "mobile";
			};
	  }
	| {
			id: string;
			kind: "switcher";
			label: Record<Language, string>;
			views: ProjectShowcaseView[];
	  }
	| {
			id: string;
			kind: "walkthrough";
			heading: Record<Language, string>;
	  }
	| {
			id: string;
			kind: "evidence-ledger";
			heading: Record<Language, string>;
			items: ProjectLedgerItem[];
	  };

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
	linkLabel?: Record<Language, string>;
	ogImage?: string;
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
	sections?: ProjectSection[];
	year: string;
	accent: string;
	status: ProjectStatus;
	inConstruction?: boolean;
	timeline?: Record<Language, string>;
	architectureBadge: string;
}

/**
 * Featured work is limited to artifacts that can be inspected or explained
 * today. Every entry states where the evidence lives: a public repository,
 * a live deployment, or a private case study. Avoid ungrounded metrics or
 * stack claims that the repository cannot back up.
 */
export const projects: Project[] = [
	{
		id: "zentric",
		ogImage: "/images/zentric/catalog-dark-current.webp",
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
			evidenceHref:
				"https://github.com/D-MachadoDev/Zentric/blob/main/backend/Zentric.Tests/E2E/PostgresConcurrencyE2ETests.cs",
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
			en: "One purchase, several stores, and stock that must stay correct. Zentric brings products into a shared cart, reserves units for 15 minutes, and splits the order by seller. The hard part sits behind the interface: preventing two buyers from claiming the last unit. The public repository includes a PostgreSQL concurrency test for that exact case.",
			es: "Una compra, varias tiendas y un inventario que debe mantenerse correcto. Zentric reúne los productos en un carrito, reserva unidades durante 15 minutos y separa el pedido por vendedor. La parte difícil ocurre detrás de la interfaz: evitar que dos compradores se queden con la última unidad. El repositorio público incluye una prueba con PostgreSQL para ese caso.",
			pt: "Uma compra, várias lojas e um estoque que precisa continuar correto. Zentric reúne os produtos em um carrinho, reserva unidades por 15 minutos e divide o pedido por lojista. A parte crítica acontece atrás da interface: impedir que dois compradores fiquem com a última unidade. O repositório público inclui um teste com PostgreSQL para esse cenário.",
		},
		architectureHighlights: {
			en: [
				"Reserve stock for 15 minutes so simultaneous buyers cannot claim the last unit.",
				"Split one checkout into separate seller orders with independent inventory and delivery tracking.",
				"Keep payment and inventory rules in the C# domain, verified by an end-to-end PostgreSQL concurrency test.",
			],
			es: [
				"Reserva el inventario durante 15 minutos para evitar que dos compras simultáneas se lleven la última unidad.",
				"Divide un solo pago en pedidos independientes por tienda con control propio de inventario y entregas.",
				"Mantiene las reglas de cobro y stock en el dominio C#, respaldadas por una prueba E2E de concurrencia en PostgreSQL.",
			],
			pt: [
				"Reserva o estoque por 15 minutos para evitar que duas compras simultâneas levem a última unidade.",
				"Divide um único checkout em pedidos independentes por loja com controle próprio de estoque e entregas.",
				"Mantém as regras de pagamento e estoque no domínio C#, validadas por um teste E2E de concorrência em PostgreSQL.",
			],
		},
		indexHighlight: 0,
		aboutNote: {
			topic: {
				en: "Last-unit stock safety",
				es: "Protección de la última unidad",
				pt: "Proteção da última unidade",
			},
			text: {
				en: "My most complete public repository: a multi-vendor marketplace with 15-minute stock reservations verified against PostgreSQL.",
				es: "Mi repositorio público más completo: un marketplace multivendedor con reservas de stock por 15 minutos verificadas contra PostgreSQL.",
				pt: "Meu repositório público mais completo: um marketplace multivendedor com reservas de estoque por 15 minutos verificadas no PostgreSQL.",
			},
			order: 1,
		},
		evidence: [
			{
				value: "GitHub",
				label: {
					en: "public source repository",
					es: "repositorio público",
					pt: "repositório público",
				},
			},
			{
				value: "15 min",
				label: {
					en: "stock reservation window",
					es: "ventana de reserva de stock",
					pt: "janela de reserva de estoque",
				},
			},
			{
				value: "MIT",
				label: {
					en: "open-source license",
					es: "licencia de código abierto",
					pt: "licença open source",
				},
			},
		],
		tags: [
			".NET",
			"C#",
			"PostgreSQL",
			"React",
			"TypeScript",
			"@tanstack/react-router",
			"@tanstack/react-query",
			"zod",
		],
		link: "https://zentric.me/buyer",
		github: "https://github.com/D-MachadoDev/Zentric",
		license: "MIT",
		showcase: [
			{
				src: "/images/zentric/catalog-dark-current.webp",
				url: "zentric.me/buyer",
				theme: "dark",
				alt: {
					en: "Dark-mode storefront screen of Zentric showing featured items and category chips",
					es: "Pantalla oscura del catálogo de Zentric con productos destacados y chips de categoría",
					pt: "Tela escura do catálogo da Zentric com produtos em destaque e filtros de categoria",
				},
				caption: {
					en: "Buyers browse featured products across independent stores inside one catalog.",
					es: "Los compradores exploran productos destacados de distintas tiendas en un mismo catálogo.",
					pt: "Os compradores exploram produtos de diferentes lojas no mesmo catálogo.",
				},
			},
			{
				src: "/images/zentric/audio-filter-current.webp",
				url: "zentric.me/buyer?category=audio",
				theme: "dark",
				alt: {
					en: "Zentric catalog filtered down to audio products in dark mode",
					es: "Catálogo de Zentric filtrado por la categoría Audio en modo oscuro",
					pt: "Catálogo da Zentric filtrado pela categoria Áudio no modo escuro",
				},
				caption: {
					en: "Filtering keeps category state in the URL so buyers can compare items cleanly.",
					es: "Los filtros viven en la URL para compartir o comparar referencias sin perder el estado.",
					pt: "Os filtros ficam na URL para comparar itens sem perder o contexto.",
				},
			},
			{
				src: "/images/zentric/product-dark-current.webp",
				url: "zentric.me/buyer/products/demo",
				theme: "dark",
				alt: {
					en: "Product detail layout in Zentric displaying variants, seller info, and stock availability",
					es: "Vista de detalle de producto en Zentric con variantes, tienda y disponibilidad",
					pt: "Detalhe de produto na Zentric exibindo variantes, loja e disponibilidade",
				},
				caption: {
					en: "Each product page surfaces store ownership, variants, and live unit availability before checkout.",
					es: "Cada ficha muestra la tienda responsable, las variantes y las unidades disponibles antes de pagar.",
					pt: "Cada página mostra a loja responsável, variantes e estoque disponível antes da compra.",
				},
			},
			{
				src: "/images/zentric/zentric-cart.webp",
				url: "zentric.me/buyer/cart",
				theme: "dark",
				alt: {
					en: "Shared shopping cart view grouping items from multiple Zentric sellers",
					es: "Vista del carrito compartido agrupando productos de varias tiendas en Zentric",
					pt: "Carrinho compartilhado agrupando itens de diferentes lojistas na Zentric",
				},
				caption: {
					en: "One cart splits automatically into separate seller orders when checkout is confirmed.",
					es: "Un mismo carrito se separa automáticamente en subpedidos por tienda al confirmar la compra.",
					pt: "Um mesmo carrinho é separado automaticamente em pedidos por loja na confirmação.",
				},
			},
		],
		sections: [
			{
				id: "zentric-walkthrough",
				kind: "walkthrough",
				heading: {
					en: "Screens and flows",
					es: "Pantallas y flujos",
					pt: "Telas e fluxos",
				},
			},
			{
				id: "zentric-browsing",
				kind: "narrative",
				heading: {
					en: "From shared catalog to filtered comparison",
					es: "Del catálogo compartido a la comparación filtrada",
					pt: "Do catálogo compartilhado à comparação filtrada",
				},
				body: {
					en: "The frontend uses @tanstack/react-router for URL-backed filtering, @tanstack/react-query for server state caching, and zod schemas to validate API payloads at the boundary before rendering product cards.",
					es: "El frontend usa @tanstack/react-router para filtros persistidos en la URL, @tanstack/react-query para estado del servidor y esquemas zod que validan la respuesta antes de renderizar cada ficha.",
					pt: "O frontend usa @tanstack/react-router para filtros na URL, @tanstack/react-query para estado do servidor e esquemas zod que validam a resposta antes de renderizar cada produto.",
				},
				stage: {
					view: {
						src: "/images/zentric/audio-filter-current.webp",
						url: "zentric.me/buyer?category=audio",
						theme: "dark",
						alt: {
							en: "Filtered Audio category grid inside Zentric buyer storefront",
							es: "Grilla de productos filtrada por Audio en la vista de comprador de Zentric",
							pt: "Grade filtrada pela categoria Áudio na vitrine de comprador da Zentric",
						},
						caption: {
							en: "Filtering by Audio narrows the catalog while keeping active parameters in the address bar.",
							es: "Filtrar por Audio acota el catálogo manteniendo el estado activo en la barra de dirección.",
							pt: "Filtrar por Áudio reduz o catálogo mantendo os parâmetros ativos na URL.",
						},
					},
				},
			},
			{
				id: "zentric-checkout-deck",
				kind: "switcher",
				label: {
					en: "Product and cart views",
					es: "Detalle de producto y carrito",
					pt: "Detalhe do produto e carrinho",
				},
				views: [
					{
						src: "/images/zentric/product-dark-current.webp",
						url: "zentric.me/buyer/products/demo",
						theme: "dark",
						alt: {
							en: "Zentric product screen showing variant selector and availability state",
							es: "Ficha de producto en Zentric con selector de variantes y disponibilidad",
							pt: "Página de produto na Zentric com seletor de variantes e disponibilidade",
						},
						caption: {
							en: "Variant pricing and stock status stay visible next to the add-to-cart action.",
							es: "El precio por variante y el estado de inventario permanecen visibles junto al botón de agregar.",
							pt: "Preço por variante e status de estoque ficam visíveis junto ao botão de adicionar.",
						},
					},
					{
						src: "/images/zentric/zentric-cart.webp",
						url: "zentric.me/buyer/cart",
						theme: "dark",
						alt: {
							en: "Zentric multi-seller cart separating items by independent store",
							es: "Carrito multivendedor de Zentric separando artículos por tienda independiente",
							pt: "Carrinho multivendedor da Zentric separando itens por loja",
						},
						caption: {
							en: "Buyers review grouped store totals before starting the 15-minute reservation window.",
							es: "El comprador revisa el subtotal por tienda antes de iniciar la reserva de 15 minutos.",
							pt: "O comprador revisa o subtotal por loja antes de iniciar a reserva de 15 minutos.",
						},
					},
				],
			},
			{
				id: "zentric-evidence",
				kind: "evidence-ledger",
				heading: {
					en: "Inspectable evidence",
					es: "Evidencia verificable",
					pt: "Evidência verificável",
				},
				items: [
					{
						label: {
							en: "Concurrency guard",
							es: "Control de concurrencia",
							pt: "Controle de concorrência",
						},
						detail: {
							en: "End-to-end PostgreSQL test confirming only one buyer wins the last available unit during parallel checkout requests.",
							es: "Prueba E2E contra PostgreSQL que confirma que solo un comprador gana la última unidad ante solicitudes paralelas.",
							pt: "Teste E2E com PostgreSQL confirmando que apenas um comprador leva a última unidade em compras simultâneas.",
						},
						href: "https://github.com/D-MachadoDev/Zentric/blob/main/backend/Zentric.Tests/E2E/PostgresConcurrencyE2ETests.cs",
						hrefLabel: {
							en: "PostgresConcurrencyE2ETests.cs",
							es: "PostgresConcurrencyE2ETests.cs",
							pt: "PostgresConcurrencyE2ETests.cs",
						},
					},
					{
						label: {
							en: "Architecture",
							es: "Arquitectura",
							pt: "Arquitetura",
						},
						detail: {
							en: "Hexagonal C# / .NET backend isolating domain rules for cart splitting, order state, and inventory reservation from persistence.",
							es: "Backend hexagonal en C# / .NET que aísla las reglas de carrito, estado de pedidos y reservas de inventario de la capa de datos.",
							pt: "Backend hexagonal em C# / .NET isolando regras de carrinho, pedidos e reserva de estoque da persistência.",
						},
						href: "https://github.com/D-MachadoDev/Zentric",
						hrefLabel: {
							en: "Open GitHub repository",
							es: "Abrir repositorio en GitHub",
							pt: "Abrir repositório no GitHub",
						},
					},
				],
			},
		],
		year: "2026",
		accent: "#A78BFA",
		status: "open_source",
		architectureBadge: "Hexagonal · .NET + PostgreSQL",
	},
	{
		id: "faroo",
		ogImage: "/images/faroo/faroo-landing-current.webp",
		previewVideo: "/videos/faroo-preview.mp4",
		previewPoster: "/videos/faroo-poster.webp",
		title: "Faroo — Clear rent tracking for owners",
		category: "Rental management",
		role: "Developer",
		summary: {
			en: "Replace scattered WhatsApp receipts and spreadsheets with one clear view of monthly rent, uploaded proofs, and property listings.",
			es: "Reemplaza comprobantes sueltos por WhatsApp y hojas de cálculo con una sola vista de arriendos del mes, soportes y catálogo público.",
			pt: "Substitui comprovantes soltos no WhatsApp e planilhas por uma única visão de aluguéis do mês, comprovantes e catálogo público.",
		},
		description: {
			en: "Built for independent landlords in Colombia. Faroo pairs a dark editorial landing page with automatic city detection, an owner dashboard for reviewing rent receipts stored in Cloudflare R2, a tenant consultation portal, PWA support, and a public listing catalog at faroo.tech/explorar.",
			es: "Construido para propietarios independientes en Colombia. Faroo combina una portada editorial con detección automática de ciudad, panel para revisar comprobantes guardados en Cloudflare R2, portal de consulta para inquilinos, soporte PWA y catálogo público en faroo.tech/explorar.",
			pt: "Construído para proprietários independentes na Colômbia. Faroo combina uma landing editorial com detecção automática de cidade, painel para revisar comprovantes salvos no Cloudflare R2, portal de consulta para inquilinos, suporte PWA e catálogo público em faroo.tech/explorar.",
		},
		architectureHighlights: {
			en: [
				"Store transfer receipts in Cloudflare R2 via the S3-compatible SDK with production startup guards.",
				"Run scheduled billing reminders and background tasks with Hangfire backed by PostgreSQL.",
				"Verify behavior across five test projects: Unit, Integration, Architecture, E2E, and Smoke.",
			],
			es: [
				"Guarda comprobantes de transferencia en Cloudflare R2 mediante el SDK compatible con S3 y guardas de arranque en producción.",
				"Ejecuta recordatorios de cobro y tareas en segundo plano con Hangfire sobre PostgreSQL.",
				"Verifica el sistema con cinco suites de prueba: Unit, Integration, Architecture, E2E y Smoke.",
			],
			pt: [
				"Armazena comprovantes de transferência no Cloudflare R2 via SDK compatível com S3 e checagens de boot em produção.",
				"Executa lembretes de cobrança e tarefas em segundo plano com Hangfire sobre PostgreSQL.",
				"Verifica o comportamento em cinco suítes de teste: Unit, Integration, Architecture, E2E e Smoke.",
			],
		},
		indexHighlight: 0,
		aboutNote: {
			topic: {
				en: "Receipts and background jobs",
				es: "Soportes y tareas programadas",
				pt: "Comprovantes e tarefas em segundo plano",
			},
			text: {
				en: "Faroo keeps monthly charges, tenant payment proofs in Cloudflare R2, and a public rental catalog in one product.",
				es: "Faroo reúne los cobros del mes, los soportes en Cloudflare R2 y un catálogo público de inmuebles en un solo producto.",
				pt: "Faroo reúne cobranças mensais, comprovantes no Cloudflare R2 e um catálogo público de imóveis em um único produto.",
			},
			order: 2,
		},
		evidence: [
			{
				value: "Live",
				label: {
					en: "public site and catalog",
					es: "sitio y catálogo públicos",
					pt: "site e catálogo públicos",
				},
			},
			{
				value: "5",
				label: {
					en: "automated test suites",
					es: "suites de prueba automatizadas",
					pt: "suítes de teste automatizadas",
				},
			},
			{
				value: "R2",
				label: {
					en: "receipt object storage",
					es: "almacenamiento de comprobantes",
					pt: "armazenamento de comprovantes",
				},
			},
		],
		tags: [".NET 10", "React 19", "TypeScript", "PostgreSQL", "Hangfire", "Cloudflare R2", "PWA", "Docker"],
		link: "https://faroo.tech/explorar",
		showcase: [
			{
				src: "/images/faroo/faroo-dashboard.webp",
				url: "faroo.tech/dashboard",
				theme: "dark",
				alt: {
					en: "Faroo owner dashboard summarizing monthly rent charges and receipt review status",
					es: "Panel de propietario de Faroo con resumen mensual de arriendos y estado de revisión",
					pt: "Painel do proprietário no Faroo com resumo mensal de aluguéis e status de revisão",
				},
				caption: {
					en: "Owners review pending transfers, confirmed payments, and overdue balances from one screen.",
					es: "Los propietarios revisan transferencias pendientes, pagos confirmados y saldos desde una sola pantalla.",
					pt: "Proprietários acompanham transferências pendentes, pagamentos confirmados e saldos em uma só tela.",
				},
			},
			{
				src: "/images/faroo/faroo-landing-current.webp",
				url: "faroo.tech",
				theme: "dark",
				alt: {
					en: "Current Faroo public landing page showing Colombian housing photography and monthly summary card",
					es: "Portada pública actual de Faroo con fotografía residencial colombiana y resumen mensual",
					pt: "Página inicial atual do Faroo com fotografia residencial colombiana e resumo mensal",
				},
				caption: {
					en: "The public landing adapts city examples automatically and links straight to the live catalog.",
					es: "La portada adapta los ejemplos por ciudad de forma automática y enlaza directo al catálogo público.",
					pt: "A página inicial adapta exemplos por cidade automaticamente e leva direto ao catálogo público.",
				},
			},
			{
				src: "/images/faroo/faroo-compare-current.webp",
				url: "faroo.tech/#hoy-vs-faroo",
				theme: "dark",
				alt: {
					en: "Side-by-side comparison on Faroo contrasting three closed chat rows against one payment review card",
					es: "Comparación en Faroo entre tres filas compactas de chat y una tarjeta única de revisión de pago",
					pt: "Comparação no Faroo entre três linhas compactas de chat e um cartão único de revisão",
				},
				caption: {
					en: "An interactive review card lets visitors confirm or reject a transfer with a clear reason.",
					es: "La tarjeta interactiva permite confirmar o rechazar una transferencia explicando el motivo.",
					pt: "O cartão interativo permite confirmar ou recusar uma transferência com motivo claro.",
				},
			},
			{
				src: "/images/faroo/faroo-explorar.webp",
				url: "faroo.tech/explorar",
				theme: "light",
				alt: {
					en: "Public Faroo rental catalog with city and price filters",
					es: "Catálogo público de Faroo con filtros por ciudad y canon",
					pt: "Catálogo público do Faroo com filtros por cidade e valor",
				},
				caption: {
					en: "Prospective tenants browse published properties without creating an account.",
					es: "Los interesados consultan inmuebles publicados sin necesidad de crear cuenta.",
					pt: "Interessados exploram imóveis publicados sem precisar criar conta.",
				},
			},
		],
		sections: [
			{
				id: "faroo-landing",
				kind: "narrative",
				heading: {
					en: "From scattered chats to one review card",
					es: "De chats sueltos a una sola tarjeta de revisión",
					pt: "De conversas soltas para um único cartão de revisão",
				},
				body: {
					en: "The public landing page contrasts three compact WhatsApp payment rows with Faroo's single confirmation flow. City examples update automatically from /api/geo with a quiet fallback to Colombia.",
					es: "La portada contrasta tres filas compactas de cobros por WhatsApp con el flujo único de confirmación de Faroo. Los ejemplos por ciudad se actualizan automáticamente desde /api/geo con respaldo silencioso a Colombia.",
					pt: "A página inicial contrasta três linhas compactas de cobrança no WhatsApp com o fluxo único de confirmação do Faroo. Os exemplos por cidade são atualizados via /api/geo com fallback para a Colômbia.",
				},
				stage: {
					view: {
						src: "/images/faroo/faroo-compare-current.webp",
						url: "faroo.tech/#hoy-vs-faroo",
						theme: "dark",
						alt: {
							en: "Faroo comparison band pairing three unread chat previews with the confirm or reject payment widget",
							es: "Banda comparativa de Faroo con tres filas de chat sin revisar frente al panel de confirmar o rechazar",
							pt: "Seção comparativa do Faroo com três chats não lidos ao lado do painel de confirmar ou recusar",
						},
						caption: {
							en: "Visitors can test confirming or rejecting a reported payment before creating an account.",
							es: "Los visitantes prueban confirmar o rechazar un pago reportado antes de registrarse.",
							pt: "Visitantes testam confirmar ou recusar um pagamento antes de criar conta.",
						},
					},
				},
			},
			{
				id: "faroo-operations",
				kind: "switcher",
				label: {
					en: "Owner workflows and public catalog",
					es: "Flujos del propietario y catálogo",
					pt: "Fluxos do proprietário e catálogo",
				},
				views: [
					{
						src: "/images/faroo/faroo-landing-current.webp",
						url: "faroo.tech",
						theme: "dark",
						alt: {
							en: "Faroo hero section featuring Colombian apartment photography and rent overview card",
							es: "Encabezado de Faroo con fotografía residencial colombiana y tarjeta de resumen de cobros",
							pt: "Topo do Faroo com fotografia residencial colombiana e cartão de resumo",
						},
						caption: {
							en: "Editorial hero paired with live city examples and direct access to the rental catalog.",
							es: "Portada editorial con ejemplos por ciudad y acceso directo al catálogo de arriendos.",
							pt: "Topo editorial com exemplos por cidade e acesso direto ao catálogo de imóveis.",
						},
					},
					{
						src: "/images/faroo/faroo-charges.webp",
						url: "faroo.tech/charges",
						theme: "light",
						alt: {
							en: "Charges management table inside Faroo showing monthly balances and verification actions",
							es: "Tabla de gestión de cobros de Faroo con saldos mensuales y acciones de verificación",
							pt: "Tabela de cobranças do Faroo com saldos mensais e ações de verificação",
						},
						caption: {
							en: "Every monthly charge links directly to the uploaded receipt stored in Cloudflare R2.",
							es: "Cada cobro mensual enlaza directamente al comprobante guardado en Cloudflare R2.",
							pt: "Cada cobrança mensal aponta para o comprovante armazenado no Cloudflare R2.",
						},
					},
					{
						src: "/images/faroo/faroo-contracts.webp",
						url: "faroo.tech/contracts",
						theme: "light",
						alt: {
							en: "Lease contracts list in Faroo showing active terms and tenant assignments",
							es: "Listado de contratos en Faroo con vigencias activas e inquilinos asignados",
							pt: "Lista de contratos no Faroo com vigências ativas e inquilinos",
						},
						caption: {
							en: "Contracts track terms, tenants, and property status in one structured timeline.",
							es: "Los contratos reúnen vigencia, inquilino y estado del inmueble en una misma línea.",
							pt: "Contratos reúnem vigência, inquilino e status do imóvel em um só lugar.",
						},
					},
					{
						src: "/images/faroo/faroo-explorar.webp",
						url: "faroo.tech/explorar",
						theme: "light",
						alt: {
							en: "Faroo public listings page with search and price filter controls",
							es: "Vista pública de exploración en Faroo con filtros de búsqueda y canon",
							pt: "Página pública de exploração no Faroo com filtros de busca e valor",
						},
						caption: {
							en: "Available listings appear in the public catalog for direct browsing.",
							es: "Los inmuebles disponibles se publican en el catálogo abierto para consulta directa.",
							pt: "Imóveis disponíveis aparecem no catálogo aberto para consulta direta.",
						},
					},
				],
			},
			{
				id: "faroo-evidence",
				kind: "evidence-ledger",
				heading: {
					en: "Inspectable details",
					es: "Detalles verificables",
					pt: "Detalhes verificáveis",
				},
				items: [
					{
						label: {
							en: "Storage",
							es: "Almacenamiento",
							pt: "Armazenamento",
						},
						detail: {
							en: "Cloudflare R2 configured through the S3-compatible SDK (AWSSDK.S3), validated at startup by production guards.",
							es: "Cloudflare R2 integrado mediante el SDK compatible con S3 (AWSSDK.S3) y validado en el arranque de producción.",
							pt: "Cloudflare R2 integrado via SDK compatível com S3 (AWSSDK.S3) e validado na inicialização em produção.",
						},
					},
					{
						label: {
							en: "Verification suites",
							es: "Suites de prueba",
							pt: "Suítes de teste",
						},
						detail: {
							en: "Five separate test projects in the private solution: Faroo.UnitTests, Faroo.IntegrationTests, Faroo.ArchitectureTests, Faroo.E2E, and Faroo.SmokeTests.",
							es: "Cinco proyectos de prueba separados en la solución privada: Faroo.UnitTests, Faroo.IntegrationTests, Faroo.ArchitectureTests, Faroo.E2E y Faroo.SmokeTests.",
							pt: "Cinco projetos de teste na solução privada: Faroo.UnitTests, Faroo.IntegrationTests, Faroo.ArchitectureTests, Faroo.E2E e Faroo.SmokeTests.",
						},
					},
					{
						label: {
							en: "Public catalog",
							es: "Catálogo público",
							pt: "Catálogo público",
						},
						detail: {
							en: "Live property discovery and owner landing page deployed at faroo.tech.",
							es: "Portada de propietarios y catálogo público desplegados en faroo.tech.",
							pt: "Landing de proprietários e catálogo público publicados em faroo.tech.",
						},
						href: "https://faroo.tech/explorar",
						hrefLabel: {
							en: "Open faroo.tech/explorar",
							es: "Abrir faroo.tech/explorar",
							pt: "Abrir faroo.tech/explorar",
						},
					},
				],
			},
		],
		year: "2026",
		accent: "#D4B038",
		status: "case_study",
		architectureBadge: "Clean Arch · Hangfire + Cloudflare R2",
	},
	{
		id: "roda",
		ogImage: "/images/roda/roda-tracking.webp",
		title: "Roda — Repair tracking for workshops",
		category: "Workshop operations",
		role: "Developer",
		summary: {
			en: "Track repair orders, approve budgets with an email verification code, and reconcile interrupted status updates per tab.",
			es: "Gestiona órdenes de reparación, aprueba presupuestos con un código por correo y reconcilia cambios de etapa interrumpidos por pestaña.",
			pt: "Gerencia ordens de reparo, aprova orçamentos com código por e-mail e reconcilia atualizações de etapa interrompidas por aba.",
		},
		description: {
			en: "A TypeScript monorepo running on Cloudflare Workers, D1, and R2. Mechanics create orders with photos and line items; customers open a read-only tracking token URL (/seguimiento/:token) on their phone to review the budget and confirm decisions with an email verification code without creating an account.",
			es: "Monorepo en TypeScript desplegado sobre Cloudflare Workers, D1 y R2. El taller registra órdenes con fotos y conceptos; el cliente abre un enlace público con token (/seguimiento/:token) en el celular para revisar el presupuesto y confirmar decisiones con un código por correo sin registrarse.",
			pt: "Monorepo em TypeScript rodando em Cloudflare Workers, D1 e R2. A oficina registra ordens com fotos e itens; o cliente abre um link público com token (/seguimiento/:token) no celular para revisar o orçamento e confirmar decisões com um código por e-mail sem criar conta.",
		},
		architectureHighlights: {
			en: [
				"Cloudflare Workers API paired with D1 relational storage, R2 photo storage, and email-verified budget approvals.",
				"Idempotent order-creation and stage-transition attempts tracked in sessionStorage so uncertain requests revert and reconcile against server state.",
				"PWA shell with Playwright end-to-end tests covering order flows, email-code approval, and public tracking.",
			],
			es: [
				"API en Cloudflare Workers junto con base relacional D1, fotos en R2 y aprobación de presupuestos con código por correo.",
				"Intentos idempotentes de alta y cambio de etapa guardados en sessionStorage para revertir la selección si la respuesta es incierta y reconciliar contra el servidor.",
				"Aplicación PWA con pruebas E2E en Playwright sobre el flujo de órdenes, aprobación por correo y seguimiento público.",
			],
			pt: [
				"API em Cloudflare Workers com banco relacional D1, fotos no R2 e aprovação de orçamento com código por e-mail.",
				"Tentativas idempotentes de criação e mudança de etapa guardadas em sessionStorage para reverter a seleção em respostas incertas e reconciliar com o servidor.",
				"PWA com testes E2E em Playwright cobrindo ordens, aprovação por e-mail e acompanhamento público.",
			],
		},
		indexHighlight: 1,
		evidence: [
			{
				value: "GitHub",
				label: {
					en: "D-MachadoDev/Roda",
					es: "D-MachadoDev/Roda",
					pt: "D-MachadoDev/Roda",
				},
			},
			{
				value: "Live",
				label: {
					en: "Cloudflare Workers + D1 + R2",
					es: "Cloudflare Workers + D1 + R2",
					pt: "Cloudflare Workers + D1 + R2",
				},
			},
			{
				value: "E2E",
				label: {
					en: "Playwright workflow suite",
					es: "suite Playwright de flujos",
					pt: "suíte Playwright de fluxos",
				},
			},
		],
		tags: [
			"TypeScript",
			"React",
			"Cloudflare Workers",
			"D1",
			"R2",
			"PWA",
			"Playwright",
		],
		link: "https://roda.davidmachado.dev",
		github: "https://github.com/D-MachadoDev/Roda",
		license: "MIT",
		showcase: [
			{
				src: "/images/roda/roda-tracking.webp",
				url: "roda.davidmachado.dev/seguimiento/:token",
				theme: "light",
				alt: {
					en: "Desktop public repair tracking page in Roda showing itemized work, intake photo, stages, and email-code approval buttons",
					es: "Vista pública de seguimiento en Roda con desglose del arreglo, foto de ingreso, etapas y botones de aprobación con código por correo",
					pt: "Página pública de acompanhamento no Roda com itens do serviço, foto de entrada, etapas e botões de aprovação com código por e-mail",
				},
				caption: {
					en: "Customers inspect line items, intake photos, and timeline notes, then approve or reject via an email verification code.",
					es: "El cliente revisa conceptos, fotos de ingreso e historial, y aprueba o rechaza con un código enviado por correo.",
					pt: "O cliente consulta itens, fotos de entrada e histórico, e aprova ou recusa com um código enviado por e-mail.",
				},
			},
			{
				src: "/images/roda/roda-tracking-mobile.webp",
				url: "roda.davidmachado.dev/seguimiento/:token",
				theme: "light",
				alt: {
					en: "Mobile viewport of Roda public tracking showing intake photo, email-code decision buttons, and repair stages",
					es: "Vista móvil del seguimiento público de Roda con foto de ingreso, botones de decisión por correo y etapas de reparación",
					pt: "Visualização móvel do acompanhamento no Roda com foto de entrada, botões de decisão por e-mail e etapas do reparo",
				},
				caption: {
					en: "Built for phone screens so customers can review intake photos and confirm their decision with an email code.",
					es: "Pensado para el celular: muestra fotos de ingreso, decisión con código por correo y avance por etapas.",
					pt: "Pensado para o celular: exibe fotos de entrada, decisão com código por e-mail e avanço por etapas.",
				},
			},
			{
				src: "/images/roda/roda-access.webp",
				url: "roda.davidmachado.dev/acceso",
				theme: "light",
				alt: {
					en: "Split sign-in screen for Roda with a dark workshop summary panel and an Entrar/Crear cuenta card with Google and email/password options",
					es: "Pantalla de acceso de Roda en dos columnas con panel oscuro de resumen y tarjeta Entrar/Crear cuenta con Google y correo/contraseña",
					pt: "Tela de acesso do Roda em duas colunas com painel escuro de resumo e cartão Entrar/Criar conta com Google e e-mail/senha",
				},
				caption: {
					en: "Workshop owners switch between sign-in and account creation using Google (when configured) or email and password.",
					es: "Los talleres alternan entre entrar y crear cuenta mediante Google (cuando está configurado) o correo y contraseña.",
					pt: "Oficinas alternam entre entrar e criar conta usando Google (quando configurado) ou e-mail e senha.",
				},
			},
		],
		sections: [
			{
				id: "roda-mobile",
				kind: "narrative",
				heading: {
					en: "Email-code approval on mobile and tab-scoped recovery",
					es: "Aprobación por correo en móvil y recuperación por pestaña",
					pt: "Aprovação por e-mail no celular e recuperação por aba",
				},
				body: {
					en: "Customers review the order on their phone and confirm or reject the quote with a 6-digit email verification code. On the workshop side, Roda stores pending idempotency markers for order creation and stage transitions in sessionStorage: if a request fails or returns an uncertain response, the UI reverts the stage selector and lets the operator re-check server state before retrying.",
					es: "El cliente revisa la orden desde el celular y confirma o rechaza el presupuesto con un código de 6 dígitos por correo. Del lado del taller, Roda guarda en sessionStorage el marcador idempotente del alta o cambio de etapa en curso: si una petición falla o queda incierta, revierte la selección visible y permite consultar el estado en el servidor antes de reintentar.",
					pt: "O cliente revisa a ordem no celular e confirma ou recusa o orçamento com um código de 6 dígitos por e-mail. Do lado da oficina, o Roda guarda em sessionStorage o marcador idempotente da criação ou mudança de etapa: se uma requisição falha ou fica incerta, reverte a seleção visível e permite consultar o estado no servidor antes de tentar de novo.",
				},
				stage: {
					aspect: "mobile",
					view: {
						src: "/images/roda/roda-tracking-mobile.webp",
						url: "roda.davidmachado.dev/seguimiento/:token",
						theme: "light",
						alt: {
							en: "Roda customer tracking page rendered at 390px phone width showing email-code decision buttons",
							es: "Página de seguimiento para cliente de Roda en 390 px con los botones de decisión por código de correo",
							pt: "Página de acompanhamento do cliente no Roda em 390 px com os botões de decisão por código de e-mail",
						},
						caption: {
							en: "Customers inspect intake photos, choose approve or reject with an email code, and follow stage progress on a 390px screen.",
							es: "El cliente ve las fotos de ingreso, elige aprobar o rechazar con código al correo y sigue las etapas en 390 px.",
							pt: "O cliente vê as fotos de entrada, escolhe aprovar ou recusar com código por e-mail e acompanha as etapas em 390 px.",
						},
					},
				},
			},
			{
				id: "roda-access-view",
				kind: "narrative",
				heading: {
					en: "Focused workshop access",
					es: "Acceso directo para el taller",
					pt: "Acesso direto para a oficina",
				},
				body: {
					en: "The sign-in screen pairs a dark overview panel with an Entrar/Crear cuenta card supporting Google OAuth (when enabled) and email/password credentials, alongside a local theme selector.",
					es: "La pantalla de acceso combina un panel oscuro de resumen con una tarjeta Entrar/Crear cuenta que admite Google (cuando está habilitado) y correo con contraseña, además de selector de tema.",
					pt: "A tela de acesso combina um painel escuro de resumo com um cartão Entrar/Criar conta que suporta Google (quando habilitado) e e-mail com senha, além do seletor de tema.",
				},
				stage: {
					view: {
						src: "/images/roda/roda-access.webp",
						url: "roda.davidmachado.dev/acceso",
						theme: "light",
						alt: {
							en: "Split sign-in layout on roda.davidmachado.dev/acceso",
							es: "Diseño de acceso en dos columnas en roda.davidmachado.dev/acceso",
							pt: "Layout de acesso em duas colunas em roda.davidmachado.dev/acceso",
						},
						caption: {
							en: "Split layout with dark brand summary on the left and sign-in/sign-up controls on the right.",
							es: "Composición en dos columnas con resumen de marca a la izquierda y controles de acceso a la derecha.",
							pt: "Composição em duas colunas com resumo da marca à esquerda e controles de acesso à direita.",
						},
					},
				},
			},
			{
				id: "roda-evidence",
				kind: "evidence-ledger",
				heading: {
					en: "Inspectable details",
					es: "Detalles verificables",
					pt: "Detalhes verificáveis",
				},
				items: [
					{
						label: {
							en: "Runtime & data",
							es: "Infraestructura",
							pt: "Infraestrutura",
						},
						detail: {
							en: "Configured in wrangler.jsonc with Cloudflare Workers, a D1 relational database, and an R2 photo bucket.",
							es: "Configurado en wrangler.jsonc con Cloudflare Workers, base relacional D1 y almacenamiento de fotos en R2.",
							pt: "Configurado em wrangler.jsonc com Cloudflare Workers, banco relacional D1 e armazenamento de fotos no R2.",
						},
					},
					{
						label: {
							en: "Source code",
							es: "Código fuente",
							pt: "Código-fonte",
						},
						detail: {
							en: "Public repository on GitHub (MIT license).",
							es: "Repositorio público en GitHub (licencia MIT).",
							pt: "Repositório público no GitHub (licença MIT).",
						},
						href: "https://github.com/D-MachadoDev/Roda",
						hrefLabel: {
							en: "View D-MachadoDev/Roda",
							es: "Ver D-MachadoDev/Roda",
							pt: "Ver D-MachadoDev/Roda",
						},
					},
					{
						label: {
							en: "Live product",
							es: "Producto en vivo",
							pt: "Produto no ar",
						},
						detail: {
							en: "Public access and token tracking routes live on Cloudflare.",
							es: "Acceso público y rutas de seguimiento por token en vivo sobre Cloudflare.",
							pt: "Acesso público e rotas de acompanhamento por token no ar pela Cloudflare.",
						},
						href: "https://roda.davidmachado.dev",
						hrefLabel: {
							en: "Open roda.davidmachado.dev",
							es: "Abrir roda.davidmachado.dev",
							pt: "Abrir roda.davidmachado.dev",
						},
					},
				],
			},
		],
		year: "2026",
		accent: "#EAB308",
		status: "open_source",
		architectureBadge: "Workers · D1 + R2 + PWA",
	},
	{
		id: "chefnutri",
		ogImage: "/images/chefnutri/chefnutri-home.webp",
		title: "ChefNutri — Everyday meals & local market",
		category: "Meal planning",
		role: "Developer",
		summary: {
			en: "Plan realistic meals with clear portions, compare local market prices in COP, and read food-science comparisons without guilt lists.",
			es: "Organiza comidas reales con porciones claras, compara precios de mercado en COP y lee comparativas científicas sin listas de prohibidos.",
			pt: "Planeja refeições reais com porções claras, compara preços de mercado em COP e traz ciência de alimentos sem listas de proibição.",
		},
		description: {
			en: "Live at chefnutriales.com, built with Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres, and Better Auth. It includes four public surfaces (/, /recetas, /mercado with local Copacabana reference prices and Leaflet/OSM mapping, and /ciencia), backed by 7 recorded ADRs plus domain and API tests.",
			es: "En vivo en chefnutriales.com, construido con Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres y Better Auth. Reúne cuatro vistas públicas (/, /recetas, /mercado con precios de referencia en Copacabana y mapa Leaflet/OSM, y /ciencia), respaldado por 7 ADRs y pruebas de dominio y API.",
			pt: "No ar em chefnutriales.com, construído com Next.js App Router, TypeScript, Drizzle ORM, Neon Postgres e Better Auth. Reúne quatro rotas públicas (/, /recetas, /mercado com preços de referência em Copacabana e mapa Leaflet/OSM, e /ciencia), com 7 ADRs e testes de domínio e API.",
		},
		architectureHighlights: {
			en: [
				"Next.js App Router backed by Drizzle ORM, Neon Postgres, and Better Auth with guest-first import.",
				"Seven Architecture Decision Records (ADR-001 through ADR-007) documenting data, auth, local taxonomy, and hosting choices.",
				"Strict educational scope with traceable sources across /, /recetas, /mercado, and /ciencia.",
			],
			es: [
				"Next.js App Router con Drizzle ORM, Neon Postgres y Better Auth con importación idempotente desde modo invitado.",
				"Siete Architecture Decision Records (ADR-001 a ADR-007) que documentan datos, autenticación, taxonomía local y despliegue.",
				"Alcance educativo con fuentes trazables repartido en /, /recetas, /mercado y /ciencia.",
			],
			pt: [
				"Next.js App Router com Drizzle ORM, Neon Postgres e Better Auth com importação idempotente do modo convidado.",
				"Sete Architecture Decision Records (ADR-001 a ADR-007) documentando dados, autenticação, taxonomia local e hospedagem.",
				"Escopo educativo com fontes rastreáveis em /, /recetas, /mercado e /ciencia.",
			],
		},
		evidence: [
			{
				value: "Live",
				label: {
					en: "chefnutriales.com",
					es: "chefnutriales.com",
					pt: "chefnutriales.com",
				},
			},
			{
				value: "7 ADRs",
				label: {
					en: "documented architecture choices",
					es: "decisiones documentadas",
					pt: "decisões documentadas",
				},
			},
			{
				value: "4 routes",
				label: {
					en: "public surfaces live",
					es: "rutas públicas activas",
					pt: "rotas públicas ativas",
				},
			},
		],
		tags: [
			"Next.js",
			"TypeScript",
			"Drizzle ORM",
			"Neon Postgres",
			"Better Auth",
			"Leaflet",
			"PWA",
		],
		link: "https://chefnutriales.com",
		showcase: [
			{
				src: "/images/chefnutri/chefnutri-home.webp",
				url: "chefnutriales.com",
				theme: "light",
				alt: {
					en: "ChefNutri home screen displaying the featured meal card, filters, and portion macros",
					es: "Portada de ChefNutri con la tarjeta del plato del día, filtros y macros por porción",
					pt: "Página inicial do ChefNutri com cartão do prato do dia, filtros e macros",
				},
				caption: {
					en: "Visitors pick a featured dish, scan protein and energy numbers, and enter cook mode directly.",
					es: "Los visitantes eligen un plato protagonista, revisan proteína y energía y abren el modo cocina.",
					pt: "Visitantes escolhem o prato em destaque, veem proteína e energia e abrem o modo cozinha.",
				},
			},
			{
				src: "/images/chefnutri/chefnutri-recetas.webp",
				url: "chefnutriales.com/recetas",
				theme: "light",
				alt: {
					en: "Recipe catalog on ChefNutri with search input and ingredient filter chips",
					es: "Catálogo de recetas de ChefNutri con buscador y filtros por ingrediente",
					pt: "Catálogo de receitas do ChefNutri com busca e filtros por ingrediente",
				},
				caption: {
					en: "Accent-insensitive search and preparation-time filters narrow down full recipe sheets.",
					es: "La búsqueda sin tildes y los filtros de tiempo acotan fichas completas listas para cocinar.",
					pt: "Busca sem acentos e filtros de tempo refinam fichas completas prontas para cozinhar.",
				},
			},
			{
				src: "/images/chefnutri/chefnutri-mercado.webp",
				url: "chefnutriales.com/mercado",
				theme: "light",
				alt: {
					en: "ChefNutri market reference page showing Copacabana COP sample prices and household calculator",
					es: "Vista de mercado de ChefNutri con tiquete de referencia en COP para Copacabana y calculadora por hogar",
					pt: "Página de mercado do ChefNutri com preços de referência em COP e calculadora por residência",
				},
				caption: {
					en: "Sample COP basket lines scale by household size and shopping frequency with clear reference labels.",
					es: "La canasta base en COP se escala según personas y frecuencia, marcando siempre qué es referencia.",
					pt: "A cesta base em COP escala conforme pessoas e frequência, sinalizando o que é referência.",
				},
			},
			{
				src: "/images/chefnutri/chefnutri-ciencia.webp",
				url: "chefnutriales.com/ciencia",
				theme: "light",
				alt: {
					en: "ChefNutri food science comparison cards contrasting everyday foods with cited sources",
					es: "Tarjetas comparativas de ciencia en ChefNutri contrastando alimentos cotidianos con fuentes citadas",
					pt: "Cartões comparativos de ciência no ChefNutri contrastando alimentos comuns com fontes citadas",
				},
				caption: {
					en: "Side-by-side comparisons cite official nutrition tables instead of banning everyday foods.",
					es: "Las comparativas citan tablas oficiales en lugar de prohibir alimentos cotidianos.",
					pt: "As comparações citam tabelas oficiais em vez de proibir alimentos do dia a dia.",
				},
			},
		],
		sections: [
			{
				id: "chefnutri-surfaces",
				kind: "switcher",
				label: {
					en: "Recipes, market, and science routes",
					es: "Rutas de recetas, mercado y ciencia",
					pt: "Rotas de receitas, mercado e ciência",
				},
				views: [
					{
						src: "/images/chefnutri/chefnutri-recetas.webp",
						url: "chefnutriales.com/recetas",
						theme: "light",
						alt: {
							en: "ChefNutri recipes index displaying four full dish cards with cooking durations",
							es: "Índice de recetas de ChefNutri con tarjetas de platos y tiempos de cocción",
							pt: "Índice de receitas do ChefNutri com cartões e tempos de preparo",
						},
						caption: {
							en: "Searchable recipe index with ingredient chips and quick time filters.",
							es: "Índice filtrable por ingrediente y tiempo de preparación.",
							pt: "Índice filtrável por ingrediente e tempo de preparo.",
						},
					},
					{
						src: "/images/chefnutri/chefnutri-mercado.webp",
						url: "chefnutriales.com/mercado",
						theme: "light",
						alt: {
							en: "Local market calculator on ChefNutri with Copacabana store price lines",
							es: "Calculadora de mercado local de ChefNutri con líneas de referencia en Copacabana",
							pt: "Calculadora de mercado local do ChefNutri com linhas de referência em Copacabana",
						},
						caption: {
							en: "Honest COP reference basket linked to household size and frequency.",
							es: "Canasta de referencia en COP ajustada al tamaño del hogar y frecuencia.",
							pt: "Cesta de referência em COP ajustada ao tamanho da casa e frequência.",
						},
					},
					{
						src: "/images/chefnutri/chefnutri-ciencia.webp",
						url: "chefnutriales.com/ciencia",
						theme: "light",
						alt: {
							en: "Evidence-backed food comparison screen comparing panela drink and soda",
							es: "Pantalla de comparativa alimentaria en ChefNutri entre aguapanela y gaseosa",
							pt: "Tela comparativa de alimentos no ChefNutri entre aguapanela e refrigerante",
						},
						caption: {
							en: "Every comparison surfaces its source badges and practical context.",
							es: "Cada comparativa expone sus fuentes y contexto práctico.",
							pt: "Cada comparação mostra suas fontes e contexto prático.",
						},
					},
				],
			},
			{
				id: "chefnutri-evidence",
				kind: "evidence-ledger",
				heading: {
					en: "Inspectable details",
					es: "Detalles verificables",
					pt: "Detalhes verificáveis",
				},
				items: [
					{
						label: {
							en: "Recorded ADRs",
							es: "ADRs registrados",
							pt: "ADRs registrados",
						},
						detail: {
							en: "ADR-001 to ADR-007 cover Next.js + Drizzle + Neon, guest-first Better Auth, Aburrá Valley market taxonomy, science traceability, compliance, kinetic guides, and hosting.",
							es: "ADR-001 a ADR-007 cubren Next.js + Drizzle + Neon, Better Auth guest-first, taxonomía del Valle de Aburrá, trazabilidad científica, cumplimiento, guías cinéticas y hosting.",
							pt: "ADR-001 a ADR-007 cobrem Next.js + Drizzle + Neon, Better Auth guest-first, taxonomia do Valle de Aburrá, rastreabilidade científica, conformidade, guias cinéticos e hospedagem.",
						},
					},
					{
						label: {
							en: "Live site",
							es: "Sitio en vivo",
							pt: "Site no ar",
						},
						detail: {
							en: "Public routes live at chefnutriales.com across /, /recetas, /mercado, and /ciencia.",
							es: "Rutas públicas en vivo en chefnutriales.com: /, /recetas, /mercado y /ciencia.",
							pt: "Rotas públicas no ar em chefnutriales.com: /, /recetas, /mercado e /ciencia.",
						},
						href: "https://chefnutriales.com",
						hrefLabel: {
							en: "Open chefnutriales.com",
							es: "Abrir chefnutriales.com",
							pt: "Abrir chefnutriales.com",
						},
					},
				],
			},
		],
		year: "2026",
		accent: "#F97316",
		status: "case_study",
		inConstruction: false,
		architectureBadge: "Next.js · Neon + Better Auth + 7 ADRs",
	},
	{
		id: "negozio",
		ogImage: "/images/negozio/negozio-search.webp",
		previewVideo: "/videos/negozio-preview.mp4",
		previewPoster: "/videos/negozio-poster.webp",
		title: "NegozioApp — Local business booking directory",
		category: "Appointment booking",
		role: "Developer",
		summary: {
			en: "Discover local businesses, pick an open slot, and prevent double bookings at the database level with Cloudflare D1 unique indexes.",
			es: "Encuentra negocios locales, elige un horario disponible y evita reservas duplicadas desde la base de datos con índices únicos en D1.",
			pt: "Encontre negócios locais, escolha um horário livre e evite reservas duplicadas no banco de dados com índices únicos no D1.",
		},
		description: {
			en: "A local directory and booking workflow running on Cloudflare Pages, Workers, Queues, and D1. Double bookings are blocked by the database unique index idx_bookings_active_slot_unique, and notification retries stay idempotent through idx_notifications_booking_type. The live link opens the temp-auth preview environment.",
			es: "Directorio local y flujo de reservas sobre Cloudflare Pages, Workers, Queues y D1. Las reservas dobles se bloquean mediante el índice único idx_bookings_active_slot_unique y los reintentos de notificación se mantienen idempotentes con idx_notifications_booking_type. El enlace público abre la vista previa (temp-auth).",
			pt: "Diretório local e fluxo de agendamento em Cloudflare Pages, Workers, Queues e D1. Reservas duplas são bloqueadas pelo índice único idx_bookings_active_slot_unique e notificações seguem idempotentes via idx_notifications_booking_type. O link público abre a prévia (temp-auth).",
		},
		architectureHighlights: {
			en: [
				"Use a database uniqueness rule to reject conflicting bookings for the same slot.",
				"Keep asynchronous notifications idempotent with idx_notifications_booking_type on Cloudflare D1.",
				"Validate booking flows with Playwright end-to-end tests in the private repository.",
			],
			es: [
				"Usa una regla de unicidad en la base de datos para rechazar reservas simultáneas en el mismo horario.",
				"Mantiene idempotentes las notificaciones en cola mediante idx_notifications_booking_type en Cloudflare D1.",
				"Valida el flujo de reservas con pruebas E2E de Playwright en el repositorio privado.",
			],
			pt: [
				"Usa uma regra de unicidade no banco para rejeitar reservas conflitantes no mesmo horário.",
				"Mantém notificações em fila idempotentes com idx_notifications_booking_type no Cloudflare D1.",
				"Valida o fluxo de agendamento com testes E2E em Playwright no repositório privado.",
			],
		},
		indexHighlight: 0,
		evidence: [
			{
				value: "Preview",
				label: {
					en: "temp-auth deployment",
					es: "vista previa temp-auth",
					pt: "prévia temp-auth",
				},
			},
			{
				value: "D1",
				label: {
					en: "unique slot & notification indexes",
					es: "índices únicos de cita y aviso",
					pt: "índices únicos de agenda e aviso",
				},
			},
			{
				value: "E2E",
				label: {
					en: "Playwright coverage",
					es: "pruebas Playwright",
					pt: "testes Playwright",
				},
			},
		],
		tags: [
			"React",
			"TypeScript",
			"Cloudflare Workers",
			"Cloudflare D1",
			"Queues",
			"Playwright",
		],
		link: "https://temp-auth.react-directoriomvp.pages.dev/",
		linkLabel: {
			en: "Open preview (temp-auth)",
			es: "Abrir vista previa (temp-auth)",
			pt: "Abrir prévia (temp-auth)",
		},
		showcase: [
			{
				src: "/images/negozio/negozio-search.webp",
				url: "temp-auth.react-directoriomvp.pages.dev",
				theme: "light",
				alt: {
					en: "NegozioApp directory search screen displaying local service cards and category filters",
					es: "Buscador del directorio NegozioApp con tarjetas de negocios locales y filtros por categoría",
					pt: "Busca do diretório NegozioApp com cartões de serviços locais e filtros",
				},
				caption: {
					en: "Customers search local businesses by category or name inside the temp-auth preview.",
					es: "Los clientes buscan negocios locales por categoría o nombre en la vista previa temp-auth.",
					pt: "Clientes buscam negócios locais por categoria ou nome na prévia temp-auth.",
				},
			},
			{
				src: "/images/negozio/negozio-slots.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/slots",
				theme: "light",
				alt: {
					en: "Available time-slot picker for a local business in NegozioApp",
					es: "Selector de horarios disponibles para un negocio local en NegozioApp",
					pt: "Seletor de horários disponíveis para um negócio local no NegozioApp",
				},
				caption: {
					en: "Slot selection enforces database-level uniqueness so two requests never double-book the same hour.",
					es: "La selección de horario respalda su disponibilidad con un índice único para evitar citas dobles.",
					pt: "A escolha de horário garante unicidade no banco para evitar agendamentos duplicados.",
				},
			},
			{
				src: "/images/negozio/negozio-dashboard.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/b/dashboard",
				theme: "light",
				alt: {
					en: "Business owner dashboard inside NegozioApp showing upcoming appointments",
					es: "Panel del negocio en NegozioApp mostrando las próximas citas reservadas",
					pt: "Painel do lojista no NegozioApp exibindo os próximos agendamentos",
				},
				caption: {
					en: "Business owners manage services, schedules, and incoming bookings from one panel.",
					es: "Cada negocio administra sus servicios, horarios y citas entrantes desde un solo panel.",
					pt: "Cada negócio gerencia serviços, horários e reservas em um só painel.",
				},
			},
		],
		sections: [
			{
				id: "negozio-flow",
				kind: "switcher",
				label: {
					en: "Booking flow and owner panel",
					es: "Flujo de reserva y panel del negocio",
					pt: "Fluxo de reserva e painel do negócio",
				},
				views: [
					{
						src: "/images/negozio/negozio-services.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/services",
						theme: "light",
						alt: {
							en: "Service list with pricing and duration inside a NegozioApp business profile",
							es: "Lista de servicios con precio y duración dentro del perfil de un negocio en NegozioApp",
							pt: "Lista de serviços com preço e duração no perfil do negócio no NegozioApp",
						},
						caption: {
							en: "Services define exact duration before exposing open appointment slots.",
							es: "Cada servicio define su duración exacta antes de habilitar horarios disponibles.",
							pt: "Cada serviço define sua duração exata antes de exibir horários livres.",
						},
					},
					{
						src: "/images/negozio/negozio-slots.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/slots",
						theme: "light",
						alt: {
							en: "Calendar and hour selection screen preventing overlapping reservations",
							es: "Pantalla de calendario y selección de horas que evita reservas solapadas",
							pt: "Tela de calendário e seleção de horários evitando reservas sobrepostas",
						},
						caption: {
							en: "Backed by idx_bookings_active_slot_unique in Cloudflare D1.",
							es: "Respaldado por idx_bookings_active_slot_unique en Cloudflare D1.",
							pt: "Garantido por idx_bookings_active_slot_unique no Cloudflare D1.",
						},
					},
					{
						src: "/images/negozio/negozio-bookings.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/bookings",
						theme: "light",
						alt: {
							en: "Bookings queue table in NegozioApp showing appointment statuses",
							es: "Tabla de reservas en NegozioApp mostrando el estado de cada cita",
							pt: "Tabela de reservas no NegozioApp mostrando o status de cada horário",
						},
						caption: {
							en: "Confirmed and pending bookings appear in real time for the business owner.",
							es: "Las citas confirmadas y pendientes aparecen ordenadas para el negocio.",
							pt: "Reservas confirmadas e pendentes aparecem organizadas para o lojista.",
						},
					},
				],
			},
			{
				id: "negozio-evidence",
				kind: "evidence-ledger",
				heading: {
					en: "Inspectable details",
					es: "Detalles verificables",
					pt: "Detalhes verificáveis",
				},
				items: [
					{
						label: {
							en: "Database guards",
							es: "Índices en D1",
							pt: "Índices no D1",
						},
						detail: {
							en: "schema.sql and migration 0003 define idx_bookings_active_slot_unique and idx_notifications_booking_type to block double bookings and duplicate queue notifications.",
							es: "schema.sql y la migración 0003 definen idx_bookings_active_slot_unique e idx_notifications_booking_type para bloquear citas dobles y avisos duplicados.",
							pt: "schema.sql e a migração 0003 definem idx_bookings_active_slot_unique e idx_notifications_booking_type para bloquear reservas duplas e avisos duplicados.",
						},
					},
					{
						label: {
							en: "Preview environment",
							es: "Entorno de vista previa",
							pt: "Ambiente de prévia",
						},
						detail: {
							en: "Explicitly labeled preview deployment hosted on the temp-auth branch.",
							es: "Despliegue de vista previa etiquetado explícitamente bajo temp-auth.",
							pt: "Deploy de prévia rotulado explicitamente como temp-auth.",
						},
						href: "https://temp-auth.react-directoriomvp.pages.dev/",
						hrefLabel: {
							en: "Open preview (temp-auth)",
							es: "Abrir vista previa (temp-auth)",
							pt: "Abrir prévia (temp-auth)",
						},
					},
				],
			},
		],
		year: "2025",
		accent: "#38BDF8",
		status: "private",
		architectureBadge: "Workers · D1 Unique Indexes + Queues",
	},
];

const projectTerms: Record<string, Record<"es" | "pt", string>> = {
	Developer: { es: "Desarrollador", pt: "Desenvolvedor" },
	"Product concept author": { es: "Diseño de producto", pt: "Design de produto" },
	"Rental management": { es: "Arriendos y cobros", pt: "Aluguéis e cobranças" },
	"Workshop operations": { es: "Operación de talleres", pt: "Operação de oficinas" },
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
