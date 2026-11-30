import type { Language } from "../i18n";

export type ProjectStatus = "open_source" | "private";

export interface ProjectEvidence {
	value: string;
	label: Record<Language, string>;
}

export interface ProjectShowcaseView {
	src: string;
	url?: string;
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

export interface Project {
	id: string;
	title: string;
	category: string;
	role: string;
	summary: Record<Language, string>;
	description: Record<Language, string>;
	architectureHighlights: Record<Language, string[]>;
	evidence: ProjectEvidence[];
	tags: string[];
	link?: string;
	github?: string;
	license?: string;
	showcase?: ProjectShowcaseView[];
	featureShowcases?: ProjectShowcaseFeature[];
	year: string;
	accent: string;
	status: ProjectStatus;
	inConstruction?: boolean;
	timeline?: Record<Language, string>;
	architectureBadge: string;
}

const constructionTimelineLabel: Record<Language, string> = {
	en: "In construction · Q1 2027 pilot",
	es: "En construcción · Piloto Q1 2027",
	pt: "Em construção · Piloto Q1 2027",
};

const hitlLabel: Record<Language, string> = {
	en: "exception & proof review",
	es: "revisión con evidencia citada",
	pt: "revisão com evidência citada",
};

const ledgerLabel: Record<Language, string> = {
	en: ".NET 10 + PostgreSQL engine",
	es: "motor .NET 10 + PostgreSQL",
	pt: "motor .NET 10 + PostgreSQL",
};

const extractionLabel: Record<Language, string> = {
	en: "structured schema + citations",
	es: "esquema JSON + citas de origen",
	pt: "esquema JSON + citações",
};

const testLabel: Record<Language, string> = {
	en: "automated tests",
	es: "pruebas automatizadas",
	pt: "testes automatizados",
};

const cqrsLabel: Record<Language, string> = {
	en: "CQRS handlers",
	es: "handlers CQRS",
	pt: "handlers CQRS",
};

const runtimeLabel: Record<Language, string> = {
	en: "Full-Stack (.NET 10 + React 19)",
	es: "Full-Stack (.NET 10 + React 19)",
	pt: "Full-Stack (.NET 10 + React 19)",
};

const etlLabel: Record<Language, string> = {
	en: "incremental pipeline",
	es: "pipeline incremental",
	pt: "pipeline incremental",
};

const starLabel: Record<Language, string> = {
	en: "dimensional schema",
	es: "esquema dimensional",
	pt: "esquema dimensional",
};

const biLabel: Record<Language, string> = {
	en: "Power BI dashboards",
	es: "dashboards en Power BI",
	pt: "dashboards no Power BI",
};

const sqlLabel: Record<Language, string> = {
	en: "PostgreSQL + Hangfire + S3",
	es: "PostgreSQL + Hangfire + S3",
	pt: "PostgreSQL + Hangfire + S3",
};

const architectureLabel: Record<Language, string> = {
	en: "Clean Architecture",
	es: "Arquitectura Limpia",
	pt: "Clean Architecture",
};

const productDesignLabel: Record<Language, string> = {
	en: "product design case study",
	es: "caso de diseño de producto",
	pt: "estudo de design de produto",
};

const nutritionLabel: Record<Language, string> = {
	en: "nutrition and culinary planning",
	es: "planificación nutricional y culinaria",
	pt: "planejamento nutricional e culinário",
};

const deterministicLabel: Record<Language, string> = {
	en: "deterministic calculations",
	es: "cálculos deterministas",
	pt: "cálculos determinísticos",
};

const edgeStorageLabel: Record<Language, string> = {
	en: "Cloudflare edge storage",
	es: "almacenamiento en edge",
	pt: "armazenamento em edge",
};

const asyncQueueLabel: Record<Language, string> = {
	en: "async booking alerts",
	es: "alertas asíncronas de citas",
	pt: "alertas assíncronos",
};

const oauthJwtLabel: Record<Language, string> = {
	en: "Web Crypto HS256 JWT",
	es: "JWT HS256 con Web Crypto",
	pt: "JWT HS256 com Web Crypto",
};

/**
 * Featured work is limited to artifacts that can be inspected or explained
 * today. Every entry states where the evidence lives: a public repository or
 * a private case study. Avoid delivery dates, adoption metrics, or stack
 * claims that the available evidence cannot back up.
 */
export const projects: Project[] = [
	{
		id: "zentric",
		title: "Zentric — Multi-Vendor Marketplace",
		category: "Full-Stack & DevOps",
		role: "Full-Stack & DevOps Engineer",
		summary: {
			en: "Full-stack multi-vendor marketplace with 5 role consoles, warehouse logistics, .NET 10 Hexagonal/CQRS backend, React 19 frontend, Docker, Nginx, and GitHub Actions CI/CD.",
			es: "Marketplace multi-vendedor full-stack con 5 consolas por rol, logística de bodega, backend .NET 10 Hexagonal/CQRS, frontend React 19, Docker, Nginx y CI/CD en GitHub Actions.",
			pt: "Marketplace multi-vendedor full-stack com 5 consoles por papel, logística de armazém, backend .NET 10 Hexagonal/CQRS, frontend React 19, Docker, Nginx e CI/CD no GitHub Actions.",
		},
		description: {
			en: "End-to-end multi-vendor e-commerce and logistics platform: catalog, multi-warehouse SKU inventory with atomic 15-minute checkout reservations, vendor fulfillment, split invoicing, and returns. The backend isolates domain invariants using Hexagonal Architecture, DDD, CQRS (22 command handlers, 14 query handlers), Outbox messaging, and EF Core over PostgreSQL. The React 19 + TypeScript frontend ships dedicated buyer, seller, logistics, admin, and supervisor views, backed by Docker Compose, Nginx reverse proxy, GitHub Actions workflows, 30 ADRs, and 592 xUnit tests.",
			es: "Plataforma integral de e-commerce multi-vendedor y logística: catálogo, inventario distribuido por SKU y bodega con reserva atómica de 15 minutos, despacho por vendedor, facturación dividida y devoluciones. El backend aísla las invariantes con Arquitectura Hexagonal, DDD, CQRS (22 command y 14 query handlers), Outbox y EF Core sobre PostgreSQL. El frontend en React 19 + TypeScript ofrece vistas para comprador, vendedor, logística, admin y supervisor, con Docker Compose, Nginx, pipelines en GitHub Actions, 30 ADRs y 592 pruebas xUnit.",
			pt: "Plataforma completa de e-commerce multi-vendedor e logística: catálogo, estoque distribuído por SKU e armazém com reserva atômica de 15 minutos, expedição por vendedor, faturamento dividido e devoluções. O backend isola as invariantes com Arquitetura Hexagonal, DDD, CQRS (22 command e 14 query handlers), Outbox e EF Core no PostgreSQL. O frontend em React 19 + TypeScript entrega consoles de comprador, vendedor, logística, admin e supervisor, com Docker Compose, Nginx, GitHub Actions, 30 ADRs e 592 testes xUnit.",
		},
		architectureHighlights: {
			en: [
				"Backend (.NET 10): Hexagonal Architecture, DDD aggregates, CQRS (22 commands / 14 queries), Outbox & idempotency",
				"Frontend (React 19 + TypeScript): TanStack Router & Query, Tailwind v4, shadcn/ui, 5 role-specific consoles",
				"Data & Logistics: PostgreSQL 16 via EF Core (14 DbSets), multi-warehouse SKU stock, packing & dispatch certification",
				"DevOps & CI/CD: Docker Compose multi-container, Nginx reverse proxy, healthchecks, GitHub Actions workflows",
				"Verification & Docs: 592 xUnit tests, Vitest + Playwright E2E, and 30 Architecture Decision Records (ADRs)",
			],
			es: [
				"Backend (.NET 10): Arquitectura Hexagonal, agregados DDD, CQRS (22 commands / 14 queries), Outbox e idempotencia",
				"Frontend (React 19 + TypeScript): TanStack Router y Query, Tailwind v4, shadcn/ui, 5 consolas por rol",
				"Datos y Logística: PostgreSQL 16 vía EF Core (14 DbSets), stock por SKU y bodega, empaque y certificación de entrega",
				"DevOps y CI/CD: Docker Compose multi-contenedor, Nginx reverse proxy, healthchecks y workflows en GitHub Actions",
				"Verificación y Docs: 592 pruebas xUnit, Vitest + Playwright E2E y 30 registros de decisión (ADRs)",
			],
			pt: [
				"Backend (.NET 10): Arquitetura Hexagonal, agregados DDD, CQRS (22 commands / 14 queries), Outbox e idempotência",
				"Frontend (React 19 + TypeScript): TanStack Router e Query, Tailwind v4, shadcn/ui, 5 consoles por papel",
				"Dados e Logística: PostgreSQL 16 via EF Core (14 DbSets), estoque por SKU e armazém, expedição e entrega certificada",
				"DevOps e CI/CD: Docker Compose multi-container, Nginx reverse proxy, healthchecks e workflows no GitHub Actions",
				"Verificação e Docs: 592 testes xUnit, Vitest + Playwright E2E e 30 Architecture Decision Records (ADRs)",
			],
		},
		evidence: [
			{ value: "592", label: testLabel },
			{ value: "22+14", label: cqrsLabel },
			{ value: "5 roles", label: runtimeLabel },
		],
		tags: [".NET", "C#", "React 19", "TypeScript", "PostgreSQL", "Docker", "Nginx", "CI/CD"],
		link: "https://zentric.me/buyer",
		github: "https://github.com/D-MachadoDev/Zentric",
		license: "MIT",
		showcase: [
			{
				src: "/images/zentric/zentric-dark.webp",
				url: "zentric.me",
				theme: "dark",
				alt: {
					en: "Zentric live marketplace home in dark mode featuring MacBook Pro 14 M3 Pro and ergonomic seating",
					es: "Inicio en vivo de Zentric en modo oscuro con MacBook Pro 14 M3 Pro y mobiliario de oficina",
					pt: "Início ao vivo do Zentric em modo escuro com MacBook Pro 14 M3 Pro e móveis de escritório",
				},
				caption: {
					en: "Storefront & Category Discovery (Dark Mode) — Live on zentric.me backed by Neon PostgreSQL",
					es: "Vitrina y Exploración por Categorías (Modo Oscuro) — En vivo en zentric.me conectado a Neon PostgreSQL",
					pt: "Vitrine e Categorias (Modo Escuro) — Ao vivo em zentric.me conectado ao Neon PostgreSQL",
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
					es: "Carrito Transaccional y Reserva de Stock por 15 Minutos",
					pt: "Carrinho Transacional e Reserva de Estoque por 15 Minutos",
				},
			},
			{
				src: "/images/zentric/zentric-grid.webp",
				url: "zentric.me/buyer/catalog",
				theme: "light",
				alt: {
					en: "Zentric Colombian marketplace catalog with laptops, audio, TVs, and home appliances priced in COP",
					es: "Catálogo de Zentric con tecnología, audio, televisores y hogar valorados en pesos colombianos",
					pt: "Catálogo do Zentric com tecnologia, áudio, TVs e casa precificados em COP",
				},
				caption: {
					en: "Multi-Category Catalog — Real-time filters, search, verified ratings, and COP pricing",
					es: "Catálogo Multicategoría — Filtros en vivo, búsqueda, reseñas verificadas y precios en COP",
					pt: "Catálogo Multicategoria — Filtros ao vivo, busca, avaliações verificadas e preços em COP",
				},
			},
			{
				src: "/images/zentric/zentric-product.webp",
				url: "zentric.me/buyer/catalog/macbook-pro",
				theme: "dark",
				alt: {
					en: "Zentric product detail view showing SKU variants, central warehouse stock, and checkout actions",
					es: "Detalle de producto en Zentric con variantes por SKU, stock en bodega y compra",
					pt: "Detalhe do produto no Zentric com variantes por SKU, estoque em armazém e compra",
				},
				caption: {
					en: "Product Detail, SKU Variants & Warehouse Dispatch",
					es: "Ficha Técnica, Variantes por SKU y Despacho",
					pt: "Ficha Técnica, Variantes por SKU e Expedição",
				},
			},
			{
				src: "/images/zentric/zentric-tech-dark.webp",
				url: "zentric.me",
				theme: "light",
				alt: {
					en: "Zentric light theme storefront featuring Apple MacBook Pro 14 M3 Pro and category explorer",
					es: "Vitrina diurna de Zentric con Apple MacBook Pro 14 M3 Pro y explorador de categorías",
					pt: "Vitrine clara do Zentric com Apple MacBook Pro 14 M3 Pro e explorador de categorias",
				},
				caption: {
					en: "Adaptive Light & Dark Themes backed by Design Tokens",
					es: "Temas Claro/Oscuro basados en Design Tokens",
					pt: "Temas Claro/Escuro baseados em Design Tokens",
				},
			},
			{
				src: "/images/zentric/zentric-corporate.webp",
				url: "zentric.me/acceso-corporativo",
				theme: "light",
				focalPoint: "50% 78%",
				focalScale: 1.42,
				alt: {
					en: "Zentric multi-role RBAC login station for Seller, Logistics, Supervisor, and Admin",
					es: "Estación operativa RBAC de Zentric para Vendedor, Logística, Supervisor y Admin",
					pt: "Estação operacional RBAC do Zentric para Vendedor, Logística, Supervisor e Admin",
				},
				caption: {
					en: "Multi-Role Corporate Portal (Seller, Logistics, Supervisor, Admin)",
					es: "Portal Corporativo Multi-Rol (Vendedor, Logística, Supervisor, Admin)",
					pt: "Portal Corporativo Multi-Papel (Vendedor, Logística, Supervisor, Admin)",
				},
			},
		],
		featureShowcases: [
			{
				id: "storefront-catalog",
				layout: "stacked",
				eyebrow: {
					en: "Buyer Storefront & Catalog",
					es: "Vitrina y Catálogo Multi-Bodega",
					pt: "Vitrine e Catálogo Multi-Armazém",
				},
				title: {
					en: "Layered buyer flow, backed by Neon PostgreSQL",
					es: "Flujo de compra en capas, conectado a Neon PostgreSQL",
					pt: "Fluxo de compra em camadas, conectado ao Neon PostgreSQL",
				},
				description: {
					en: "From adaptive light/dark discovery and instant search to SKU attribute selection and central warehouse availability, every card reads live stock and pricing from EF Core.",
					es: "Desde la vitrina adaptativa claro/oscuro y búsqueda instantánea hasta variantes por SKU y disponibilidad por bodega, cada vista consulta inventario y precios reales vía EF Core.",
					pt: "Da vitrine adaptativa claro/escuro e busca instantânea até variantes por SKU e disponibilidade por armazém, cada tela consulta estoque e preços reais via EF Core.",
				},
				views: [
					{
						src: "/images/zentric/zentric-tech-dark.webp",
						url: "zentric.me",
						theme: "light",
						alt: {
							en: "Zentric light theme storefront",
							es: "Vitrina clara de Zentric",
							pt: "Vitrine clara do Zentric",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/zentric/zentric-grid.webp",
						url: "zentric.me/buyer/catalog",
						theme: "light",
						alt: {
							en: "Zentric catalog product grid",
							es: "Grilla de productos del catálogo",
							pt: "Grade de produtos do catálogo",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/zentric/zentric-dark.webp",
						url: "zentric.me (dark)",
						theme: "dark",
						alt: {
							en: "Zentric dark theme hero storefront",
							es: "Vitrina nocturna de Zentric",
							pt: "Vitrine escura do Zentric",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
			},
			{
				id: "checkout-reservation",
				layout: "perspective",
				eyebrow: {
					en: "Checkout & Inventory Invariants",
					es: "Checkout e Invariantes de Inventario",
					pt: "Checkout e Invariantes de Estoque",
				},
				title: {
					en: "Atomic 15-minute stock lock before payment",
					es: "Bloqueo atómico de stock por 15 minutos antes del pago",
					pt: "Bloqueio atômico de estoque por 15 minutos antes do pagamento",
				},
				description: {
					en: "When an order moves to checkout, CQRS command handlers reserve warehouse units atomically, guard against concurrent overselling, and persist domain events via an Outbox table.",
					es: "Al confirmar una orden de compra, los handlers CQRS reservan unidades por bodega de forma atómica, evitan sobreventa concurrente y registran eventos de dominio en una tabla Outbox.",
					pt: "Ao confirmar um pedido de compra, os handlers CQRS reservam unidades por armazém atomicamente, evitam sobrevenda concorrente e registram eventos em uma tabela Outbox.",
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
				card: {
					eyebrow: {
						en: "Domain Invariants",
						es: "Invariantes de Dominio",
						pt: "Invariantes de Domínio",
					},
					badge: "CQRS + OUTBOX",
					title: {
						en: "Checkout & Warehouse Guarantees",
						es: "Garantías en Checkout y Bodega",
						pt: "Garantias no Checkout e Armazém",
					},
					items: {
						en: [
							"15-minute atomic warehouse stock reservation per SKU",
							"Idempotent command handling to prevent double charges",
							"Split fulfillment & invoicing across multiple vendors",
							"Auto-release expired locks back to sellable inventory",
						],
						es: [
							"Reserva atómica de stock por SKU y bodega durante 15 min",
							"Comandos idempotentes para evitar cobros duplicados",
							"Despacho y facturación dividida entre múltiples vendedores",
							"Liberación automática de stock si expira el tiempo de pago",
						],
						pt: [
							"Reserva atômica de estoque por SKU e armazém por 15 min",
							"Comandos idempotentes para evitar cobranças duplicadas",
							"Expedição e faturamento divididos entre vários vendedores",
							"Liberação automática de estoque se o pagamento expirar",
						],
					},
				},
			},
			{
				id: "rbac-devops",
				layout: "closeup",
				eyebrow: {
					en: "SKU Variants, RBAC & DevOps",
					es: "Variantes SKU, Consolas RBAC y DevOps",
					pt: "Variantes SKU, Consoles RBAC e DevOps",
				},
				title: {
					en: "Warehouse dispatch specs, five role consoles & CI/CD",
					es: "Ficha técnica, cinco estaciones por rol y CI/CD",
					pt: "Ficha técnica, cinco estações por papel e CI/CD",
				},
				description: {
					en: "Every product exposes central warehouse stock and SKU specs, while buyers, sellers, logistics, supervisors, and admins operate under JWT claims in .NET 10, Docker Compose, Nginx, and GitHub Actions.",
					es: "Cada producto expone stock en bodega y especificaciones por SKU, mientras compradores, vendedores, logística, supervisores y admins operan bajo claims JWT en .NET 10, Docker Compose, Nginx y GitHub Actions.",
					pt: "Cada produto expõe estoque e especificações por SKU, enquanto compradores, vendedores, logística, supervisores e admins operam sob claims JWT no .NET 10, Docker Compose, Nginx e GitHub Actions.",
				},
				views: [
					{
						src: "/images/zentric/zentric-product.webp",
						url: "zentric.me/buyer/catalog/macbook-pro",
						theme: "dark",
						alt: {
							en: "Zentric product technical specification and warehouse dispatch card",
							es: "Ficha técnica de producto y disponibilidad en bodega central de Zentric",
							pt: "Ficha técnica do produto e disponibilidade em armazém central",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/zentric/zentric-corporate.webp",
						url: "zentric.me/acceso-corporativo",
						theme: "light",
						focalPoint: "50% 78%",
						focalScale: 1.42,
						alt: {
							en: "Zentric corporate RBAC console selector for Seller, Logistics, Supervisor, and Admin",
							es: "Estación operativa RBAC de Zentric para Vendedor, Logística, Supervisor y Admin",
							pt: "Estação operacional RBAC do Zentric para Vendedor, Logística, Supervisor e Admin",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
				card: {
					eyebrow: {
						en: "Full-Stack & DevOps",
						es: "Full-Stack & DevOps",
						pt: "Full-Stack & DevOps",
					},
					badge: "MIT · LIVE",
					title: {
						en: "Architecture & Delivery Proof",
						es: "Arquitectura y Evidencia",
						pt: "Arquitetura e Evidências",
					},
					items: {
						en: [
							".NET 10 Hexagonal core: 22 command + 14 query handlers",
							"PostgreSQL 16 via EF Core (14 DbSets) + versioned migrations",
							"Docker Compose (db + api + nginx) with active healthchecks",
							"592 xUnit tests, Vitest + Playwright E2E, and 30 ADRs",
						],
						es: [
							"Núcleo Hexagonal .NET 10: 22 command + 14 query handlers",
							"PostgreSQL 16 vía EF Core (14 DbSets) + migraciones versionadas",
							"Docker Compose (db + api + nginx) con healthchecks activos",
							"592 pruebas xUnit, Vitest + Playwright E2E y 30 ADRs",
						],
						pt: [
							"Núcleo Hexagonal .NET 10: 22 command + 14 query handlers",
							"PostgreSQL 16 via EF Core (14 DbSets) + migrações versionadas",
							"Docker Compose (db + api + nginx) com healthchecks ativos",
							"592 testes xUnit, Vitest + Playwright E2E e 30 ADRs",
						],
					},
				},
			},
		],
		year: "2026",
		accent: "#3B82F6",
		status: "open_source",
		architectureBadge: "Hexagonal · .NET 10 + React 19",
	},
	{
		id: "faroo",
		title: "Faroo — Rental Control & Reconciliation",
		category: "Full-Stack & Domain",
		role: "Full-Stack Developer",
		summary: {
			en: "An academic rental operations platform for independent landlords. Faroo brings contracts, scheduled charges, payment reconciliation, and arrears follow-up into one traceable workflow.",
			es: "Plataforma académica de operación de alquileres para propietarios independientes. Faroo reúne contratos, cobros programados, conciliación de pagos y seguimiento de mora en un flujo trazable.",
			pt: "Plataforma acadêmica de operação de aluguéis para proprietários independentes. Faroo reúne contratos, cobranças programadas, conciliação de pagamentos e acompanhamento de atrasos em um fluxo rastreável.",
		},
		description: {
			en: "Faroo is a monorepo with a .NET 10 backend and a React 19, Vite, and TypeScript frontend. It models rental contracts, scheduled Hangfire billing jobs, AWS S3 receipts, photo-based payment reconciliation, and an operational arrears traffic light. Clean Architecture keeps domain rules independent from infrastructure; versioned SQL migrations and automated unit and integration tests make the system easier to evolve and verify.",
			es: "Faroo es un monorepo con backend en .NET 10 y frontend en React 19, Vite y TypeScript. Modela contratos de alquiler, cobros programados con Hangfire, comprobantes en AWS S3, conciliación de pagos y un semáforo operativo de mora. La Arquitectura Limpia mantiene las reglas de negocio independientes de la infraestructura; las migraciones SQL versionadas y las pruebas unitarias y de integración facilitan su evolución y verificación.",
			pt: "Faroo é um monorepo com backend em .NET 10 e frontend em React 19, Vite e TypeScript. Modela contratos de aluguel, cobranças programadas com Hangfire, comprovantes no AWS S3, conciliação de pagamentos e um semáforo operacional de atrasos. A Clean Architecture mantém as regras de negócio independentes da infraestrutura; migrações SQL versionadas e testes unitários e de integração facilitam sua evolução e verificação.",
		},
		architectureHighlights: {
			en: [
				"Clean Architecture split across Domain, Application, Infrastructure, and API",
				"Rental contracts, scheduled charges, and photo-based payment reconciliation",
				"React 19 + Vite + TypeScript web application",
				".NET 10 backend with PostgreSQL, Hangfire, AWS S3, and versioned SQL migrations",
				"Unit and integration tests for the core workflows",
			],
			es: [
				"Arquitectura Limpia separada en Domain, Application, Infrastructure y API",
				"Contratos de alquiler, cobros programados y conciliación de pagos mediante fotos",
				"Aplicación web con React 19, Vite y TypeScript",
				"Backend en .NET 10 con PostgreSQL, Hangfire, AWS S3 y migraciones versionadas",
				"Pruebas unitarias y de integración para los flujos principales",
			],
			pt: [
				"Clean Architecture separada em Domain, Application, Infrastructure e API",
				"Contratos de aluguel, cobranças programadas e conciliação de pagamentos por foto",
				"Aplicação web com React 19, Vite e TypeScript",
				"Backend em .NET 10 com PostgreSQL, Hangfire, AWS S3 e migrações versionadas",
				"Testes unitários e de integração para os fluxos principais",
			],
		},
		evidence: [
			{ value: ".NET 10", label: runtimeLabel },
			{ value: "Clean Architecture", label: architectureLabel },
			{ value: "PostgreSQL", label: sqlLabel },
		],
		tags: [".NET 10", "React 19", "TypeScript", "PostgreSQL", "Hangfire", "AWS S3", "Docker"],
		link: "https://faroo.tech",
		github: "https://github.com/D-MachadoDev/faroo",
		license: "MIT",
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
					es: "Dashboard de Propietario y Semáforo Cromático de Mora",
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
					pt: "Diretório público de aluguéis Faroo em Medellín e Envigado sob a Lei 820",
				},
				caption: {
					en: "Public Rental Directory — Medellín & Envigado Homes",
					es: "Vitrina Pública de Arriendos — Medellín y Envigado",
					pt: "Vitrine Pública de Imóveis — Medellín",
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
					en: "Faroo Ley 820 lease contracts management with tenant access codes and canon totals",
					es: "Gestión de contratos bajo Ley 820 en Faroo con códigos de acceso e importe mensual",
					pt: "Gestão de contratos Lei 820 no Faroo com códigos de acesso",
				},
				caption: {
					en: "Ley 820 Contracts & Tenant Access Codes",
					es: "Contratos Ley 820 y Códigos de Acceso",
					pt: "Contratos Lei 820 e Códigos de Acesso",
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
					en: "Portfolio Visibility & Marketplace",
					es: "Vitrina Pública, Propiedades y Dashboard",
					pt: "Vitrine Pública, Imóveis e Painel",
				},
				title: {
					en: "From public listings to chromatic arrears radar",
					es: "Del catálogo de arriendos al semáforo de cartera",
					pt: "Do catálogo público ao semáforo de carteira",
				},
				description: {
					en: "Landlords publish vacant units directly to the public directory and monitor occupancy, collected vs. billed COP, and delinquency severity in one real-time workspace.",
					es: "Los propietarios publican inmuebles vacantes directo a la vitrina y controlan ocupación, recaudo frente a facturación y semáforo cromático de mora en un solo panel.",
					pt: "Proprietários publicam imóveis vagos na vitrine e monitoram ocupação, arrecadação e severidade de inadimplência em um único painel.",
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
					en: "Scheduled Billing & Reconciliation",
					es: "Cobros Programados y Conciliación",
					pt: "Cobranças e Conciliação",
				},
				title: {
					en: "Hangfire billing jobs, mora ledger & time-travel simulator",
					es: "Cobros Hangfire, cálculo de mora y simulador de cartera",
					pt: "Jobs Hangfire, cálculo de multa e simulador de carteira",
				},
				description: {
					en: "Monthly rent charges fire via Hangfire jobs, accrue Ley 820 arrears deterministically, verify duplicate payment proofs stored in AWS S3, and expose a virtual-clock simulator.",
					es: "Los cánones mensuales se emiten con jobs en Hangfire, calculan mora bajo la Ley 820 de forma determinista, detectan comprobantes duplicados en AWS S3 e incluyen simulador de fechas.",
					pt: "Cobranças mensais rodam via Hangfire, calculam juros pela Lei 820 deterministicamente, detectam comprovantes duplicados no AWS S3 e oferecem simulador de datas.",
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
				card: {
					eyebrow: {
						en: "Background Jobs & Storage",
						es: "Jobs y Almacenamiento",
						pt: "Jobs e Armazenamento",
					},
					badge: "HANGFIRE + S3",
					title: {
						en: "Traceable Financial Workflow",
						es: "Flujo Financiero Trazable",
						pt: "Fluxo Financeiro Rastreável",
					},
					items: {
						en: [
							"Hangfire recurring jobs generate monthly rent charges",
							"Ley 820 deterministic arrears & late-fee breakdown",
							"AWS S3 presigned storage + duplicate receipt alerts",
							"Versioned SQL migrations over Neon PostgreSQL",
						],
						es: [
							"Jobs recurrentes en Hangfire generan cánones mensuales",
							"Cálculo determinista de días e intereses bajo Ley 820",
							"Comprobantes en AWS S3 con alerta por foto duplicada",
							"Migraciones SQL versionadas sobre Neon PostgreSQL",
						],
						pt: [
							"Jobs recorrentes no Hangfire geram cobranças mensais",
							"Cálculo determinístico de dias e juros pela Lei 820",
							"Comprovantes no AWS S3 com alerta de duplicidade",
							"Migrações SQL versionadas no Neon PostgreSQL",
						],
					},
				},
			},
			{
				id: "contracts-portal",
				layout: "closeup",
				eyebrow: {
					en: "Contracts & Passwordless Portal",
					es: "Contratos Ley 820 y Portal Inquilino",
					pt: "Contratos e Portal do Inquilino",
				},
				title: {
					en: "Full landlord-to-tenant cycle without friction",
					es: "Ciclo completo propietario ↔ inquilino sin contraseñas",
					pt: "Ciclo completo proprietário ↔ inquilino sem senha",
				},
				description: {
					en: "Tenants inspect balances, upload transfer screenshots, and download receipts using only their national ID and contract code — isolated in browser memory.",
					es: "Los arrendatarios consultan su saldo, suben soporte de transferencia y descargan recibos usando solo cédula y código de contrato sin recordar contraseñas.",
					pt: "Inquilinos consultam saldo, enviam comprovantes e baixam recibos usando apenas documento e código de contrato, sem criar senhas.",
				},
				views: [
					{
						src: "/images/faroo/faroo-contracts.webp",
						url: "faroo.tech/contracts",
						theme: "light",
						alt: {
							en: "Faroo Ley 820 lease contracts management",
							es: "Formalización y control de contratos Ley 820 en Faroo",
							pt: "Contratos Lei 820 no Faroo",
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
				card: {
					eyebrow: {
						en: "Architecture & Testing",
						es: "Arquitectura y Calidad",
						pt: "Arquitetura e Qualidade",
					},
					badge: "CLEAN ARCH · MIT",
					title: {
						en: "End-to-End Engineering Proof",
						es: "Evidencia de Ingeniería",
						pt: "Evidências de Engenharia",
					},
					items: {
						en: [
							".NET 10 Clean Architecture (Domain, App, Infra, API)",
							"React 19, Vite, TypeScript, Recharts & MSW contract mocks",
							"PostgreSQL + Outbox pattern + automated CI test suites",
							"Zero-credential tenant consultation under Ley 1581",
						],
						es: [
							"Clean Architecture en .NET 10 (Domain, App, Infra, API)",
							"React 19, Vite, TypeScript, Recharts y contratos MSW",
							"PostgreSQL + tabla Outbox y suites automáticas",
							"Consulta de inquilino en memoria bajo Ley 1581",
						],
						pt: [
							"Clean Architecture em .NET 10 (Domain, App, Infra, API)",
							"React 19, Vite, TypeScript, Recharts e mocks MSW",
							"PostgreSQL + Outbox e suítes de testes automatizados",
							"Portal do inquilino em memória sob a Lei 1581",
						],
					},
				},
			},
		],
		year: "2026",
		accent: "#C59B27",
		status: "open_source",
		architectureBadge: "Clean Arch · Hangfire + AWS S3",
	},
	{
		id: "negozio",
		title: "Negozio — Local Booking & Business Directory",
		category: "Full-Stack & Serverless",
		role: "Full-Stack & Cloudflare Developer",
		summary: {
			en: "Production local-services directory and appointment booking platform built on Cloudflare Pages, D1 (SQLite), R2, Queues, and a WhatsApp notification gateway.",
			es: "Directorio de negocios locales y plataforma de reservas en producción sobre Cloudflare Pages, D1 (SQLite), R2, Queues y pasarela de notificaciones por WhatsApp.",
			pt: "Diretório de negócios locais e plataforma de agendamentos em produção com Cloudflare Pages, D1 (SQLite), R2, Queues e gateway de WhatsApp.",
		},
		description: {
			en: "Negozio connects local wellness, barbershop, and beauty businesses in Medellín with instant slot-based appointment booking. A React 19 + TypeScript + Vite SPA communicates with Cloudflare Pages Functions backed by D1 (9 relational tables with a partial unique index preventing double-booked slots), R2 object storage for business media, crawler-aware SSR OpenGraph metadata for social previews, Google OAuth with Web Crypto HS256 JWTs, and a Cloudflare Queue consumer worker that records idempotent in-app notifications and dispatches WhatsApp confirmations via a Node Baileys gateway.",
			es: "Negozio conecta negocios locales de barbería, estética y bienestar en Medellín con reservas en línea por franjas horarias. La SPA en React 19 + TypeScript + Vite consume Cloudflare Pages Functions sobre D1 (9 tablas relacionales con índice único parcial contra dobles reservas), almacenamiento R2 para imágenes, renderizado OpenGraph selectivo para bots sociales, autenticación Google OAuth con JWT HS256 vía Web Crypto y un Worker consumidor de Cloudflare Queues que persiste notificaciones idempotentes y envía alertas a WhatsApp mediante un gateway Node con Baileys.",
			pt: "O Negozio conecta negócios locais de barbearia, estética e bem-estar em Medellín com agendamento online por horários. A SPA em React 19 + TypeScript + Vite consome Cloudflare Pages Functions sobre D1 (9 tabelas relacionais com índice único parcial contra reservas duplicadas), armazenamento R2 para mídias, OpenGraph SSR para bots sociais, Google OAuth com JWT HS256 via Web Crypto e um Worker consumidor de Cloudflare Queues que grava notificações idempotentes e envia alertas no WhatsApp via gateway Node Baileys.",
		},
		architectureHighlights: {
			en: [
				"Cloudflare Pages Functions REST API over D1 (SQLite) with partial unique index idx_bookings_active_slot_unique preventing double bookings",
				"Timezone-aware 7-day slot engine honoring business hours, slot duration, active weekdays, and minimum advance-notice windows",
				"Cloudflare R2 bucket uploads (directorio-mvp) and crawler-aware SSR OpenGraph tags under /negocio/:slug for WhatsApp and Meta previews",
				"Asynchronous Cloudflare Queues consumer worker persisting idempotent notifications and pushing best-effort WhatsApp alerts via Baileys",
				"Owner console (/b/*) protected by Google OAuth + Web Crypto HMAC-SHA256 JWT for services, bookings, walk-in service records, and daily metrics",
			],
			es: [
				"API REST en Cloudflare Pages Functions sobre D1 (SQLite) con índice único parcial idx_bookings_active_slot_unique contra dobles reservas",
				"Motor de franjas a 7 días con zona horaria del negocio, duración por turno, días activos y antelación mínima configurable",
				"Carga de imágenes a Cloudflare R2 (directorio-mvp) y OpenGraph SSR para crawlers sociales en /negocio/:slug",
				"Worker consumidor de Cloudflare Queues que registra notificaciones idempotentes y envía confirmaciones por WhatsApp vía Baileys",
				"Consola de negocio (/b/*) protegida con Google OAuth + JWT HMAC-SHA256 en Web Crypto para servicios, agenda, atenciones y métricas diarias",
			],
			pt: [
				"API REST em Cloudflare Pages Functions sobre D1 (SQLite) com índice único parcial idx_bookings_active_slot_unique contra reservas duplicadas",
				"Motor de horários para 7 dias com fuso do negócio, duração do turno, dias ativos e antecedência mínima",
				"Upload de imagens no Cloudflare R2 (directorio-mvp) e OpenGraph SSR para bots sociais em /negocio/:slug",
				"Worker consumidor de Cloudflare Queues gravando notificações idempotentes e enviando alertas no WhatsApp via Baileys",
				"Console do negócio (/b/*) protegida por Google OAuth + JWT HMAC-SHA256 em Web Crypto para serviços, agenda, atendimentos e métricas",
			],
		},
		evidence: [
			{ value: "D1 + R2", label: edgeStorageLabel },
			{ value: "Queues", label: asyncQueueLabel },
			{ value: "Google OAuth", label: oauthJwtLabel },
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
				theme: "light",
				alt: {
					en: "Negozio business owner dashboard showing daily bookings KPIs, completed revenue in COP, recent walk-in and booked records, and upcoming appointments",
					es: "Panel administrativo del negocio en Negozio con KPIs de reservas, ingresos del día en COP, servicios recientes y próximos clientes",
					pt: "Painel administrativo do negócio no Negozio com KPIs de agendamentos, faturamento diário em COP, atendimentos recentes e próximos clientes",
				},
				caption: {
					en: "Owner Console — Live KPIs, Revenue & Upcoming Clients",
					es: "Panel del Negocio — Métricas, Ingresos y Próximos Clientes",
					pt: "Painel do Negócio — Métricas, Receita e Próximos Clientes",
				},
			},
			{
				src: "/images/negozio/negozio-slots.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/negocio/lumina-studio",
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
				theme: "light",
				alt: {
					en: "Negozio owner booking agenda with 7-day selector, client filter, next appointment highlight, and cancellation actions",
					es: "Agenda de reservas para el negocio en Negozio con selector de 7 días, buscador y gestión de citas",
					pt: "Agenda de agendamentos do negócio no Negozio com seletor de 7 dias, busca e gestão de horários",
				},
				caption: {
					en: "Owner Agenda — 7-Day Booking Schedule & Status Control",
					es: "Agenda del Negocio — Control Diario de Reservas",
					pt: "Agenda do Negócio — Controle Diário de Reservas",
				},
			},
			{
				src: "/images/negozio/negozio-services.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/b/services",
				theme: "light",
				alt: {
					en: "Negozio owner service catalog manager with active toggles, pricing in COP, duration badges, and quick edits",
					es: "Gestión de catálogo de servicios en Negozio con precios en COP, duración y activación instantánea",
					pt: "Gestão de catálogo de serviços no Negozio com preços em COP, duração e ativação instantânea",
				},
				caption: {
					en: "Owner Catalog — Service Duration, Pricing & Availability Toggles",
					es: "Catálogo del Negocio — Precios, Duración y Estado",
					pt: "Catálogo do Negócio — Preços, Duração e Status",
				},
			},
			{
				src: "/images/negozio/negozio-search.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/buscar",
				theme: "light",
				alt: {
					en: "Negozio directory search results with verified local businesses, city and category filters",
					es: "Resultados de búsqueda en Negozio con negocios verificados y filtros por ciudad y categoría",
					pt: "Resultados de busca no Negozio com negócios verificados e filtros por cidade e categoria",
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
				theme: "light",
				alt: {
					en: "Negozio category explorer and verified featured businesses",
					es: "Explorador de categorías y negocios verificados en Negozio",
					pt: "Explorador de categorias e negócios verificados no Negozio",
				},
				caption: {
					en: "Category Explorer & Verified Local Businesses",
					es: "Categorías Especializadas y Negocios Verificados",
					pt: "Categorias Especializadas e Negócios Verificados",
				},
			},
			{
				src: "/images/negozio/negozio-auth.webp",
				url: "temp-auth.react-directoriomvp.pages.dev/account/auth",
				theme: "light",
				alt: {
					en: "Negozio business owner portal login powered by Google OAuth and Web Crypto JWT",
					es: "Acceso al portal de negocios Negozio con Google OAuth y JWT Web Crypto",
					pt: "Login do portal de negócios Negozio com Google OAuth e JWT Web Crypto",
				},
				caption: {
					en: "Owner Onboarding & Google OAuth (HS256 JWT)",
					es: "Acceso de Negocios con Google OAuth (JWT HS256)",
					pt: "Acesso de Negócios com Google OAuth (JWT HS256)",
				},
			},
		],
		featureShowcases: [
			{
				id: "directory-discovery",
				layout: "stacked",
				eyebrow: {
					en: "Public Directory & Edge API",
					es: "Directorio Público y Edge API",
					pt: "Diretório Público e Edge API",
				},
				title: {
					en: "Instant discovery served from Cloudflare Pages & D1",
					es: "Búsqueda y vitrina servidas desde Cloudflare Pages y D1",
					pt: "Descoberta instantânea servida pelo Cloudflare Pages e D1",
				},
				description: {
					en: "Customers search local barbershops, spas, and studios by name, category, or city while Cloudflare Pages Functions query D1 SQLite and serve crawler-specific OpenGraph previews.",
					es: "Los clientes exploran barberías, spas y estudios por nombre, categoría o ciudad mientras Cloudflare Pages Functions consulta D1 SQLite y entrega OpenGraph SSR a bots sociales.",
					pt: "Clientes buscam barbearias, spas e estúdios por nome, categoria ou cidade enquanto Cloudflare Pages Functions consulta o D1 SQLite e entrega OpenGraph SSR para bots sociais.",
				},
				views: [
					{
						src: "/images/negozio/negozio-search.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/buscar",
						theme: "light",
						alt: {
							en: "Negozio search and filter grid with verified businesses",
							es: "Buscador con filtros de ciudad y categoría y negocios verificados",
							pt: "Busca com filtros de cidade e categoria e negócios verificados",
						},
						caption: { en: "", es: "", pt: "" },
					},
					{
						src: "/images/negozio/negozio-categories.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/#categorias",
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
					en: "Timezone-Aware Slot Engine",
					es: "Motor de Agenda y Disponibilidad",
					pt: "Motor de Agenda e Disponibilidade",
				},
				title: {
					en: "Deterministic 7-day slots with unique D1 slot locks",
					es: "Franjas de 7 días con bloqueo único en D1 contra dobles citas",
					pt: "Horários de 7 dias com trava única no D1 contra reservas duplicadas",
				},
				description: {
					en: "Availability endpoints compute valid booking windows in each business's local timezone, enforce minimum advance notice, and guard against concurrent slot collisions in SQLite.",
					es: "Los endpoints de disponibilidad calculan turnos válidos según la zona horaria del negocio, validan antelación mínima y evitan colisiones concurrentes mediante un índice único parcial.",
					pt: "Os endpoints de disponibilidade calculam horários válidos no fuso do negócio, aplicam antecedência mínima e evitam colisões concorrentes com índice único parcial.",
				},
				views: [
					{
						src: "/images/negozio/negozio-slots.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/negocio/lumina-studio",
						theme: "light",
						alt: {
							en: "Negozio interactive 7-day slot booking view for Lúmina Studio",
							es: "Vista interactiva de reserva de turnos para Lúmina Studio en Negozio",
							pt: "Tela interativa de agendamento para Lúmina Studio no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
				card: {
					eyebrow: {
						en: "Booking Guarantees",
						es: "Garantías de Reserva",
						pt: "Garantias de Agendamento",
					},
					badge: "D1 + UNIQUE INDEX",
					title: {
						en: "Slot Integrity & Edge SSR",
						es: "Integridad de Turnos y SSR",
						pt: "Integridade de Horários e SSR",
					},
					items: {
						en: [
							"Partial unique index idx_bookings_active_slot_unique in D1",
							"Intl.DateTimeFormat per-business timezone & min-notice checks",
							"Service catalog snapshot preserved inside service_records",
							"Crawler-aware OpenGraph SSR at /negocio/:slug for WhatsApp shares",
						],
						es: [
							"Índice único parcial idx_bookings_active_slot_unique en D1",
							"Cálculo horario por negocio con Intl.DateTimeFormat y antelación mínima",
							"Snapshot de precio y duración en service_records al atender citas",
							"OpenGraph SSR en /negocio/:slug para previsualizaciones en WhatsApp",
						],
						pt: [
							"Índice único parcial idx_bookings_active_slot_unique no D1",
							"Cálculo por fuso horário com Intl.DateTimeFormat e antecedência mínima",
							"Snapshot de preço e duração em service_records ao concluir",
							"OpenGraph SSR em /negocio/:slug para previews no WhatsApp",
						],
					},
				},
			},
			{
				id: "serverless-notifications",
				layout: "closeup",
				eyebrow: {
					en: "Owner Console & Async Queues",
					es: "Panel del Negocio y Colas Asíncronas",
					pt: "Painel do Negócio e Filas Assíncronas",
				},
				title: {
					en: "Full business workspace for bookings, walk-ins, services & WhatsApp alerts",
					es: "Consola completa para reservas, ventas en punto, catálogo y alertas WhatsApp",
					pt: "Console completo para reservas, atendimentos avulsos, catálogo e alertas WhatsApp",
				},
				description: {
					en: "Business owners manage daily KPIs, confirm or complete appointments, toggle service catalogs, and receive idempotent notifications via NOTIFICATIONS_QUEUE and the Node Baileys WhatsApp bridge.",
					es: "Los dueños gestionan métricas diarias, completan o cancelan citas, administran catálogo de servicios y reciben alertas idempotentes vía NOTIFICATIONS_QUEUE y el gateway Node Baileys.",
					pt: "Proprietários acompanham KPIs diários, concluem ou cancelam agendamentos, gerenciam serviços e recebem alertas idempotentes via NOTIFICATIONS_QUEUE e gateway Node Baileys.",
				},
				views: [
					{
						src: "/images/negozio/negozio-dashboard.webp",
						url: "temp-auth.react-directoriomvp.pages.dev/b/dashboard",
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
						theme: "light",
						alt: {
							en: "Negozio Google OAuth login for business owners",
							es: "Inicio de sesión con Google OAuth para propietarios en Negozio",
							pt: "Login com Google OAuth para proprietários no Negozio",
						},
						caption: { en: "", es: "", pt: "" },
					},
				],
				card: {
					eyebrow: {
						en: "Serverless Architecture",
						es: "Arquitectura Serverless",
						pt: "Arquitetura Serverless",
					},
					badge: "CLOUDFLARE EDGE",
					title: {
						en: "D1, R2, Queues & Baileys",
						es: "D1, R2, Queues y Baileys",
						pt: "D1, R2, Queues e Baileys",
					},
					items: {
						en: [
							"Google ID token verification + Web Crypto HMAC-SHA256 JWTs",
							"Cloudflare R2 media uploads served behind cdn-images.negozioapp.com",
							"Cloudflare Queues consumer with ON CONFLICT idempotency",
							"Node WhatsApp gateway (@whiskeysockets/baileys) for real-time alerts",
						],
						es: [
							"Verificación Google tokeninfo + JWT HMAC-SHA256 en Web Crypto",
							"Subida de imágenes a Cloudflare R2 vía cdn-images.negozioapp.com",
							"Consumidor Cloudflare Queues con idempotencia ON CONFLICT",
							"Gateway Node en WhatsApp (@whiskeysockets/baileys) para alertas",
						],
						pt: [
							"Verificação Google tokeninfo + JWT HMAC-SHA256 em Web Crypto",
							"Upload de imagens no Cloudflare R2 via cdn-images.negozioapp.com",
							"Consumidor Cloudflare Queues com idempotência ON CONFLICT",
							"Gateway Node no WhatsApp (@whiskeysockets/baileys) para alertas",
						],
					},
				},
			},
		],
		year: "2026",
		accent: "#4F46E5",
		status: "private",
		architectureBadge: "Serverless · D1 + R2 + Queues",
	},
	{
		id: "traza-ai",
		title: "Traza AI — B2B Document & Dispute Reconciliation",
		category: "AI Systems & FinOps",
		role: "Backend & Applied AI Engineer",
		inConstruction: true,
		timeline: constructionTimelineLabel,
		summary: {
			en: "In construction (Q1 2027 pilot): B2B AI reconciliation engine solving mismatched supplier invoices, delivery slips, and WhatsApp/PDF claims without letting an LLM touch accounting math.",
			es: "En construcción (piloto Q1 2027): motor B2B con IA que concilia facturas, remisiones de entrega y reclamos por WhatsApp/PDF sin dejar que el modelo altere cálculos contables.",
			pt: "Em construção (piloto Q1 2027): motor B2B com IA que concilia faturas, romaneios e contestações via WhatsApp/PDF sem permitir que o LLM toque nos cálculos contábeis.",
		},
		description: {
			en: "Most SMB distributors and B2B finance teams lose hours every week matching scanned supplier invoices, handwritten delivery receipts (remisiones), tax withholdings (IVA / retefuente), and WhatsApp dispute messages against ERP purchase orders. Generic AI wrappers fail because they either hallucinate line totals directly into ledgers or hide why a charge failed audit. Traza AI isolates AI strictly to schema-validated Vision/LLM extraction with character-level source citations, while a deterministic .NET 10 + PostgreSQL engine verifies quantities, SKU tolerances, tax rules, and duplicate hashes before routing uncertain lines to a side-by-side human review queue.",
			es: "La mayoría de distribuidoras y equipos administrativos B2B pierden horas cada semana cruzando facturas escaneadas, remisiones físicas, retenciones (IVA y retefuente) y reclamos por WhatsApp o correo contra órdenes de compra. Los wrappers genéricos de IA fallan en producción porque alucinan totales o no justifican cada diferencia en auditoría. Traza AI confina la IA a extracción estructurada con citas verificables del documento fuente, mientras un motor determinista en .NET 10 + PostgreSQL valida cantidades, tolerancias por SKU, impuestos y duplicados antes de enviar excepciones a revisión humana.",
			pt: "Equipes financeiras B2B perdem horas conciliando faturas escaneadas, comprovantes de entrega, impostos e contestações no WhatsApp com pedidos de compra. Wrappers genéricos de IA falham porque alucinam totais ou perdem a trilha de auditoria. Traza AI restringe a IA à extração estruturada com citações da fonte, enquanto um motor determinístico em .NET 10 + PostgreSQL valida quantidades, tolerâncias por SKU, impostos e duplicidades antes de enviar exceções para revisão humana.",
		},
		architectureHighlights: {
			en: [
				"Solved B2B bottleneck: 3-way matching across purchase orders, scanned delivery slips, and PDF invoices",
				"Zero LLM arithmetic: AI emits strict JSON candidates + source bounding coordinates; .NET 10 runs all ledger math",
				"Idempotent document ingestion via SHA-256 content hashes and transactional PostgreSQL audit trails",
				"Human-in-the-loop discrepancy inbox flagging short shipments, unit-price drift, and missing tax retention",
				"Milestone roadmap: Extraction schemas & 3-way matcher core (Q4 2026) -> Pilot with Medellín distributors (Q1 2027)",
			],
			es: [
				"Problema real B2B: cruce automático a 3 puntas entre orden de compra, remisión firmada y factura PDF",
				"Cero aritmética en LLM: la IA solo extrae JSON con coordenadas fuente; .NET 10 ejecuta cada validación contable",
				"Ingesta idempotente con hash SHA-256 por documento y bitácora transaccional en PostgreSQL",
				"Bandeja de discrepancias con evidencia lado a lado para faltantes, cambios de tarifa y retenciones",
				"Hoja de ruta con tiempo: esquemas de extracción y motor a 3 puntas (Q4 2026) -> Piloto B2B (Q1 2027)",
			],
			pt: [
				"Problema real B2B: conciliação automática em 3 pontas entre pedido, comprovante de entrega e fatura PDF",
				"Zero aritmética em LLM: IA extrai JSON com coordenadas da fonte; .NET 10 executa toda a validação contábil",
				"Ingestão idempotente via hash SHA-256 e trilha transacional auditável no PostgreSQL",
				"Caixa de exceções com evidência lado a lado para divergências de quantidade, preço e impostos",
				"Cronograma: esquema de extração e motor 3-way (Q4 2026) -> Piloto com distribuidores B2B (Q1 2027)",
			],
		},
		evidence: [
			{ value: "JSON + Citations", label: extractionLabel },
			{ value: "Deterministic", label: ledgerLabel },
			{ value: "HITL Queue", label: hitlLabel },
		],
		tags: [".NET 10", "PostgreSQL", "Applied AI", "Structured Output", "FinOps", "In Construction"],
		year: "2026–2027",
		accent: "#06B6D4",
		status: "private",
		architectureBadge: "In Construction · B2B Applied AI",
	},
	{
		id: "chefnutri",
		title: "ChefNutri — Gourmet Nutrition Planner",
		category: "Product Design & AI",
		role: "Product Designer / Software Engineer",
		summary: {
			en: "A product concept that combines nutrition guidance and practical cooking. ChefNutri helps people plan healthy, flavorful meals without wasting ingredients or losing track of budget.",
			es: "Concepto de producto que combina orientación nutricional y cocina práctica. ChefNutri ayuda a planificar comidas saludables y sabrosas sin desperdiciar ingredientes ni perder de vista el presupuesto.",
			pt: "Conceito de produto que combina orientação nutricional e cozinha prática. ChefNutri ajuda a planejar refeições saudáveis e saborosas sem desperdiçar ingredientes nem perder o controle do orçamento.",
		},
		description: {
			en: "ChefNutri is a documented product and architecture case study for people who want to eat better but need practical guidance. The proposal combines a curated recipe library with calories and macros, step-by-step cooking guidance, an ingredient list that groups repeated items, and a local supermarket price comparison layer. The design keeps deterministic nutrition and shopping calculations in structured data, reserving AI for focused tasks such as interpreting a recipe link or suggesting meals from available ingredients.",
			es: "ChefNutri es un caso documentado de producto y arquitectura para personas que quieren comer mejor, pero necesitan orientación práctica. La propuesta combina un recetario curado con calorías y macronutrientes, instrucciones de cocina paso a paso, una lista de ingredientes que agrupa productos repetidos y una capa de comparación de precios en supermercados locales. El diseño mantiene los cálculos nutricionales y de compras en datos estructurados y deterministas, y reserva la IA para tareas puntuales como interpretar un enlace de receta o sugerir comidas a partir de los ingredientes disponibles.",
			pt: "ChefNutri é um estudo documentado de produto e arquitetura para pessoas que querem comer melhor, mas precisam de orientação prática. A proposta combina um acervo de receitas com calorias e macronutrientes, instruções de cozinha passo a passo, uma lista de ingredientes que agrupa itens repetidos e uma camada de comparação de preços em supermercados locais. O design mantém os cálculos nutricionais e de compras em dados estruturados e determinísticos, reservando a IA para tarefas específicas como interpretar um link de receita ou sugerir refeições a partir dos ingredientes disponíveis.",
		},
		architectureHighlights: {
			en: [
				"Recipe catalog with skill levels, calories, macros, and clear techniques",
				"Shopping-list generation that groups shared ingredients to reduce waste",
				"Deterministic nutrition and budget calculations before any AI call",
				"Progressive supermarket pricing strategy that can start with reference prices or official APIs",
				"Hybrid AI boundary for recipe-link interpretation and ingredient-based suggestions",
			],
			es: [
				"Catálogo de recetas con niveles, calorías, macros y técnicas explicadas con claridad",
				"Generación de listas que agrupa ingredientes compartidos para reducir desperdicio",
				"Cálculos nutricionales y de presupuesto deterministas antes de llamar a la IA",
				"Estrategia progresiva de precios que puede iniciar con referencias o APIs oficiales",
				"Límite claro para IA: interpretar recetas y sugerir comidas según ingredientes",
			],
			pt: [
				"Catálogo de receitas com níveis, calorias, macros e técnicas explicadas com clareza",
				"Geração de listas que agrupa ingredientes compartilhados para reduzir desperdício",
				"Cálculos nutricionais e de orçamento determinísticos antes de chamar a IA",
				"Estratégia progressiva de preços que pode começar com referências ou APIs oficiais",
				"Limite claro para IA: interpretar receitas e sugerir refeições pelos ingredientes",
			],
		},
		evidence: [
			{ value: "Product brief", label: productDesignLabel },
			{ value: "Hybrid AI", label: deterministicLabel },
			{ value: "Recipe + market flow", label: nutritionLabel },
		],
		tags: ["Product Design", "Nutrition", "AI", "Data Modeling", "UX"],
		year: "2026",
		accent: "#F97316",
		status: "private",
		architectureBadge: "Product design + hybrid AI",
	},
	{
		id: "retail-analytics",
		title: "Retail Analytics — Data Pipeline & BI",
		category: "Data Engineering & BI",
		role: "Data Analyst / Analytics Engineer",
		summary: {
			en: "Private case study: an incremental ETL pipeline, a dimensional model, and Power BI dashboards that trace every retail KPI back to source rows.",
			es: "Caso de estudio privado: pipeline ETL incremental, modelo dimensional y dashboards en Power BI que rastrean cada KPI de retail hasta las filas de origen.",
			pt: "Estudo de caso privado: pipeline ETL incremental, modelo dimensional e dashboards no Power BI que rastreiam cada KPI de varejo até as linhas de origem.",
		},
		description: {
			en: "Raw retail transactions go through an incremental ETL process with data-quality checks, land in a star schema, and feed dashboards for revenue, cohorts, and regional trends. The focus is traceability: every metric can be followed back to the source rows and the transformation that produced it.",
			es: "Las transacciones retail crudas pasan por un ETL incremental con validaciones de calidad, aterrizan en un modelo estrella y alimentan dashboards de ingresos, cohortes y tendencias regionales. El foco es la trazabilidad: cada métrica se puede seguir hasta las filas de origen y la transformación que la produjo.",
			pt: "As transações de varejo brutas passam por um ETL incremental com validações de qualidade, chegam a um modelo estrela e alimentam dashboards de receita, coortes e tendências regionais. O foco é a rastreabilidade: cada métrica pode ser seguida até as linhas de origem e a transformação que a produziu.",
		},
		architectureHighlights: {
			en: [
				"Incremental ETL with data-quality validation and error handling",
				"Star schema separating facts from dimensions",
				"Power BI dashboards for revenue, cohorts, and regional trends",
				"Private case study; a walkthrough is available on request",
			],
			es: [
				"ETL incremental con validación de calidad y manejo de errores",
				"Modelo estrella que separa hechos de dimensiones",
				"Dashboards en Power BI para ingresos, cohortes y tendencias regionales",
				"Caso de estudio privado; recorrido disponible a solicitud",
			],
			pt: [
				"ETL incremental com validação de qualidade e tratamento de erros",
				"Modelo estrela separando fatos de dimensões",
				"Dashboards no Power BI para receita, coortes e tendências regionais",
				"Estudo de caso privado; apresentação disponível sob solicitação",
			],
		},
		evidence: [
			{ value: "ETL", label: etlLabel },
			{ value: "Star", label: starLabel },
			{ value: "BI", label: biLabel },
		],
		tags: ["Python", "SQL", "PostgreSQL", "Power BI", "Docker"],
		year: "2026",
		accent: "#F59E0B",
		status: "private",
		architectureBadge: "ETL + star schema",
	},
];
