export type Language = "en" | "es" | "pt";

export const languageOrder: Language[] = ["en", "es", "pt"];

export const languageMeta: Record<
	Language,
	{ label: string; flag: string; native: string }
> = {
	en: { label: "English", flag: "🇺🇸", native: "English" },
	es: { label: "Spanish", flag: "🇨🇴", native: "Español" },
	pt: { label: "Portuguese", flag: "🇧🇷", native: "Português" },
};

export function getNextLanguage(current: Language): Language {
	const index = languageOrder.indexOf(current);
	return languageOrder[(index + 1) % languageOrder.length];
}

export const LANGUAGE_STORAGE_KEY = "davidmachado.language";

export function isLanguage(value: string | null): value is Language {
	return value === "en" || value === "es" || value === "pt";
}

function getBrowserStorage(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.localStorage;
	} catch {
		// Storage can be unavailable in private browsing or locked-down embeds.
		return null;
	}
}

export function readStoredLanguage(
	storage: Pick<Storage, "getItem"> | null = getBrowserStorage(),
): Language | null {
	try {
		const value = storage?.getItem(LANGUAGE_STORAGE_KEY) ?? null;
		return isLanguage(value) ? value : null;
	} catch {
		return null;
	}
}

export function persistLanguage(
	language: Language,
	storage: Pick<Storage, "setItem"> | null = getBrowserStorage(),
): void {
	try {
		storage?.setItem(LANGUAGE_STORAGE_KEY, language);
	} catch {
		// A blocked storage write must not break language switching.
	}
}

export function detectLanguageFrom(browserLanguage: string | undefined): Language {
	const normalized = browserLanguage?.toLowerCase() ?? "";
	if (normalized.startsWith("es")) return "es";
	if (normalized.startsWith("pt")) return "pt";
	return "en";
}

export function detectLanguage(): Language {
	const stored = readStoredLanguage();
	if (stored) return stored;
	return detectLanguageFrom(
		typeof navigator === "undefined" ? undefined : navigator.language,
	);
}

export const translations = {
	en: {
		"meta.title":
			"David Machado — Backend Software Engineer (.NET & TypeScript)",
		"meta.description":
			"Backend software engineer in Medellín, Colombia. .NET/C# and TypeScript, hexagonal architecture, PostgreSQL, Docker, and automated tests. Open-source work with public repositories.",

		"nav.work": "Work",
		"nav.about": "About",
		"nav.experience": "Experience",
		"nav.contact": "Contact",
		"nav.cta": "Get in touch",
		"nav.openMenu": "Open menu",
		"nav.closeMenu": "Close menu",
		"nav.language": "Language",
		"nav.theme": "Theme",
		"nav.translateSite": "Translate site",

		"mobile.location": "Location",
		"mobile.email": "Email",
		"mobile.language": "Language",

		"hero.available": "Available for opportunities",
		"hero.availableShort": "Available",
		"hero.subtitle1": "Backend Software Engineer",
		"hero.subtitle2": "I design systems, not just endpoints",
		"hero.subtitle3": "Clean architecture · Atomic data integrity",
		"hero.subtitle4": "Documented, tested, handed over",
		"hero.descPre": "I turn ",
		"hero.descCloud": "messy business rules",
		"hero.descMiddle": " into ",
		"hero.descDistributed": "software a team can trust",
		"hero.descAnd": ", and leave ",
		"hero.descDX": "tests, docs, and decisions",
		"hero.descPost": " behind so it stays that way.",
		"hero.ctaWork": "View my work",
		"hero.ctaContact": "Get in touch",

		"projects.badge": "SELECTED WORK",
		"projects.heading": "Selected work &",
		"projects.headingAccent": "verifiable systems",
		"projects.subtitle":
			"Backend and data systems with public repositories, documented decisions, and test suites you can inspect.",
		"projects.viewAll": "View all repositories on GitHub",
		"projects.demo": "demo",
		"projects.source": "GitHub repository",
		"projects.details": "Architecture & details",
		"projects.closeModal": "Close modal (Esc)",
		"projects.statusOpenSource": "Open source",
		"projects.statusPrivate": "Private case study",
		"projects.statusBuilding": "In construction · Q1 2027",
		"projects.privateCase": "Private case study",
		"projects.openRepo": "Open repository",
		"projects.requestWalkthrough": "Request walkthrough",
		"projects.overview": "Project overview",
		"projects.liveViews": "Live product views",
		"projects.architectureViews": "Architecture highlights",
		"projects.liveSurfaces": "live surfaces",
		"projects.liveBadge": "live",
		"projects.buildingBadge": "in construction",
		"projects.statusLiveChip": "live",
		"projects.statusPrivateChip": "private case",
		"projects.code": "code",
		"projects.tryLive": "inspect live product",
		"projects.filterAll": "all",
		"projects.filterLive": "live demos",
		"projects.filterOpenSource": "open source",
		"hero.liveNow": "systems live in production",
		"hero.proofLine":
			"592+ automated tests · Zero guesswork between domain rules and production.",
		"nav.soundLabel": "Toggle interaction sound",
		"nav.soundOn": "sound on",
		"nav.soundOff": "sound off",
		"action.copyEmail": "copy email",
		"action.copied": "copied ✓",
		"cmd.placeholder": "Search pages, live demos, or actions...",
		"cmd.empty": "No matching commands.",
		"cmd.groupDemos": "Live demos",
		"cmd.groupCases": "Case studies",
		"cmd.groupPages": "Navigation",
		"cmd.groupActions": "Quick actions",
		"cmd.hint": "navigate",
		"cmd.close": "close",
		"projects.decisions": "Key technical decisions",
		"projects.evidence": "Engineering evidence",
		"projects.stack": "Stack",
		"projects.pauseRotation": "Pause automatic rotation",
		"projects.resumeRotation": "Resume automatic rotation",
		"projects.previousProject": "Previous project",
		"projects.nextProject": "Next project",

		"about.badge": "ABOUT ME",
		"about.heading": "I write code",
		"about.headingAccent": "so other people can keep it",
		"about.p1":
			"I am a software engineering student at Universidad Pascual Bravo. What I enjoy most is the part of the job many people skip: turning an ambiguous business rule into something a team can build, test, and explain.",
		"about.p2pre": "My foundation is ",
		"about.p2cloud": "hexagonal architecture",
		"about.p2distributed": "relational data modeling",
		"about.p2and": ", and ",
		"about.p2dx": "TypeScript and .NET",
		"about.p2post":
			". I care about explicit invariants, deterministic behavior, and tests that describe the domain.",
		"about.p3":
			"I have built and documented a .NET 10 marketplace core with 592 automated tests and an open-source rental operations platform in .NET 10 and TypeScript. I am looking for a backend team where I can own small services, review code, and learn from production systems, and where clear communication matters as much as clean code.",
		"about.competencies": "Core Competencies",
		"about.skillCloud": "Containers & Environment",
		"about.skillLang": "Languages & Frameworks",
		"about.skillData": "Databases & ORM",
		"about.skillArch": "Architecture & Design",
		"about.skillDevops": "Tools & Version Control",
		"about.skillMethods": "Testing & Quality",
		"about.skillAI": "AI-assisted Engineering",
		"about.workTitle": "How I work",
		"about.workLede":
			"The part of the job that does not show up in a repository.",
		"about.work1Title": "Written communication",
		"about.work1Desc":
			"Decisions live in ADRs, READMEs, and docs, not in my head. A teammate should not need me to understand what I built.",
		"about.work2Title": "Ownership",
		"about.work2Desc":
			"I take a problem from conversation to deployment: define the rule, build it, test it, and document it.",
		"about.work3Title": "Self-directed learning",
		"about.work3Desc":
			"I learned .NET 10, DDD, CQRS, and hexagonal architecture while studying. Open source is where I test what I learn.",
		"about.work4Title": "Collaboration",
		"about.work4Desc":
			"I share context early, ask for review before it is comfortable, and keep feedback about the code, not the person.",
		"about.statProjects": "Featured Projects",
		"about.statTests": "Automated Tests (Zentric)",
		"about.statRepos": "Public Repositories",
		"about.statOpenSource": "Open-Source Systems",
		"about.downloadCv": "Download CV",
		"about.philosophy": "Software Engineering Philosophy",
		"about.phil1Title": "First Principles",
		"about.phil2Title": "Reliability First",
		"about.phil3Title": "Evidence Over Claims",
		"about.githubBadge": "GITHUB ACTIVITY",
		"about.githubTitle": "Proof of progress",
		"about.githubSummary": "contributions in the last year",
		"about.githubSynced": "Synced",
		"about.githubLess": "Less",
		"about.githubMore": "More",
		"about.notesBadge": "ENGINEERING NOTES",
		"about.notesTitle": "Architecture notes",
		"about.notesLede": "Real tradeoffs and invariants extracted from production systems.",
		"about.note1Title": "Zentric · 15-minute atomic inventory lock + Outbox",
		"about.note1Desc":
			"How CQRS checkout handlers reserve multi-warehouse stock atomically without concurrent overselling while persisting Outbox domain events.",
		"about.note2Title": "Faroo · Law 820 rental ledger & delinquency traffic light",
		"about.note2Desc":
			"Encapsulating contract clauses, CPI adjustments, and payment reconciliation in pure domain rules instead of controllers.",
		"about.note3Title": "Negozio · Edge session auth + direct R2 media uploads",
		"about.note3Desc":
			"Role-based access checks on Cloudflare Workers paired with presigned media uploads directly to object storage.",

		"exp.badge": "EXPERIENCE",
		"exp.heading": "Journey of",
		"exp.headingAccent": "growth & impact",
		"exp.subtitle":
			"A timeline of client work, open-source systems, and the education behind them.",
		"exp.typeWork": "Experience",
		"exp.typeEducation": "Education",
		"exp.typeAchievement": "Achievement",
		"exp.more": "More to come...",
		"exp.workTitle": "Independent Software Developer",
		"exp.workOrg": "Client projects & open source",
		"exp.workPeriod": "2024 - Present",
		"exp.workDesc":
			"Building transactional systems for clients and open source. Zentric: .NET 10 marketplace core with Hexagonal Architecture, DDD, CQRS, PostgreSQL, Docker, Nginx, and 592 automated tests. Faroo: Clean Architecture rental platform in .NET 10, React 19, TypeScript, PostgreSQL, Hangfire, and AWS S3 covering contracts, scheduled charges, and payment reconciliation.",
		"exp.eduTitle": "Software Engineering",
		"exp.eduOrg": "Universidad Pascual Bravo",
		"exp.eduPeriod": "2022 - Present",
		"exp.eduDesc":
			"Coursework in object-oriented programming, software architecture, relational databases, data structures, and operating systems.",
		"exp.eduTag1": "Software Engineering",
		"exp.eduTag2": "OOP & Algorithms",
		"exp.eduTag3": "Databases",

		"contact.badge": "GET IN TOUCH",
		"contact.heading": "Let's build something",
		"contact.headingAccent": "reliable",
		"contact.subtitle":
			"Open to backend and full-stack roles, and to open-source collaboration. Based in Medellín (UTC-5), working remotely.",
		"contact.formTitle": "Start an email",
		"contact.formHint":
			"This opens your email app with the message prefilled. Nothing is sent from this page.",
		"contact.labelName": "Name",
		"contact.labelEmail": "Email",
		"contact.labelMessage": "Message",
		"contact.placeholderName": "Your name",
		"contact.placeholderEmail": "your@email.com",
		"contact.placeholderMessage":
			"Tell me about your project or opportunity...",
		"contact.openDraft": "Open email draft",
		"contact.draftReady": "Email draft ready",
		"contact.draftReadySub":
			"Your email app should be open. If it did not open, write to the address below or copy it manually.",
		"contact.editDraft": "Edit message",
		"contact.email": "Email",
		"contact.location": "Medellín, Colombia",
		"contact.availability": "Availability",
		"contact.availStatus": "Open to backend roles",
		"contact.timezone": "Time Zone",
		"contact.copyright": "© 2026 David Alexander Machado Alzate",
		"contact.tagline": "Designed for clarity. Engineered for evidence.",
		"contact.builtWith": "Developed with ♥",
		"contact.openGmail": "write in gmail",
		"contact.github": "GitHub",
		"contact.linkedin": "LinkedIn",

		"meta.projects": "Projects — David Machado",
		"meta.gallery": "Gallery — David Machado",
		"meta.about": "About — David Machado",
		"nav.pond": "pond",
		"nav.projects": "projects",
		"nav.gallery": "gallery",
		"nav.sayHi": "say hi",
		"nav.lamp": "switch the light",
		"projects.viewCase": "view project",
		"game.figure.fish": "break the school",
		"game.figure.shark": "break the shark",
		"game.figure.manta": "break the manta",
		"game.figure.kraken": "break the kraken",
		"game.figure.tide": "break the tide",
		"game.power.multi": "2× balls",
		"game.power.wide": "wide",
		"game.power.drone": "sky drone",
		"game.start": "press space",
		"game.score": "score",
		"game.level": "level",
		"game.win": "cleared",
		"game.lose": "game over",
		"game.a11y":
			"Reef breaker mini game. Click or press space to launch the ball, arrow keys move the paddle.",
		"projects.scroll": "scroll",
		"projects.allRepos": "all repositories",
		"projects.allReposLede": "The rest of the public work lives on GitHub.",
		"projects.back": "all projects",
		"projects.next": "next project",
		"projects.previous": "previous",
		"projects.caseStudy": "case study",
		"projects.year": "Year",
		"projects.role": "Role",
		"projects.status": "Status",
		"projects.links": "Links",
		"projects.roleValue": "Backend engineering, architecture, tests",
		"projects.notFound": "This project does not exist.",
		"gallery.badge": "GALLERY",
		"gallery.heading": "Certifications & credentials",
		"gallery.lede":
			"Credentials I am studying for or have earned, with the honest status of each one. No badges I have not earned.",
		"gallery.credentials": "credentials",
		"gallery.status": "in progress",
		"gallery.statusInProgress": "in progress",
		"gallery.statusIssued": "issued",
		"gallery.credential": "verify credential",
		"gallery.note":
			"Issued credentials will link to their verification page when available.",
		"about.education": "Education",
		"about.educationValue":
			"Software Engineering, Universidad Pascual Bravo",
		"about.educationMeta": "2022 — present",
		"about.contactTitle": "Let's build something reliable",
		"notFound.badge": "404",
		"notFound.heading": "This page is not in the pond.",
		"notFound.lede": "The link may be old, or the page moved.",
		"notFound.cta": "Back to the pond",

		"a11y.skipToContent": "Skip to content",
		"a11y.mobileMenu": "Mobile navigation menu",
		"a11y.backToTop": "Back to top",
	},

	es: {
		"meta.title":
			"David Machado — Ingeniero de Software Backend (.NET y TypeScript)",
		"meta.description":
			"Ingeniero de software backend en Medellín, Colombia. .NET/C# y TypeScript, arquitectura hexagonal, PostgreSQL, Docker y pruebas automatizadas. Trabajo open source con repositorios públicos.",

		"nav.work": "Proyectos",
		"nav.about": "Sobre mí",
		"nav.experience": "Experiencia",
		"nav.contact": "Contacto",
		"nav.cta": "Contactar",
		"nav.openMenu": "Abrir menú",
		"nav.closeMenu": "Cerrar menú",
		"nav.language": "Idioma",
		"nav.theme": "Tema",
		"nav.translateSite": "Traducir sitio",

		"mobile.location": "Ubicación",
		"mobile.email": "Correo",
		"mobile.language": "Idioma",

		"hero.available": "Disponible para oportunidades",
		"hero.availableShort": "Disponible",
		"hero.subtitle1": "Ingeniero de Software Backend",
		"hero.subtitle2": "Diseño sistemas, no solo endpoints",
		"hero.subtitle3": "Arquitectura limpia · Integridad de datos",
		"hero.subtitle4": "Documentado, probado, transferible",
		"hero.descPre": "Convierto ",
		"hero.descCloud": "reglas de negocio enredadas",
		"hero.descMiddle": " en ",
		"hero.descDistributed": "software en el que un equipo puede confiar",
		"hero.descAnd": ", y dejo ",
		"hero.descDX": "pruebas, documentación y decisiones",
		"hero.descPost": " para que siga siéndolo.",
		"hero.ctaWork": "Ver proyectos",
		"hero.ctaContact": "Hablemos",

		"projects.badge": "PROYECTOS DESTACADOS",
		"projects.heading": "Trabajo seleccionado y",
		"projects.headingAccent": "sistemas verificables",
		"projects.subtitle":
			"Sistemas backend y de datos con repositorios públicos, decisiones documentadas y suites de pruebas que puedes inspeccionar.",
		"projects.viewAll": "Ver todos los repositorios en GitHub",
		"projects.demo": "demo",
		"projects.source": "Repositorio GitHub",
		"projects.details": "Arquitectura y detalles",
		"projects.closeModal": "Cerrar ventana (Esc)",
		"projects.statusOpenSource": "Código abierto",
		"projects.statusPrivate": "Caso privado",
		"projects.statusBuilding": "En construcción · Q1 2027",
		"projects.privateCase": "Caso de estudio privado",
		"projects.openRepo": "Abrir repositorio",
		"projects.requestWalkthrough": "Solicitar recorrido",
		"projects.overview": "Resumen del proyecto",
		"projects.liveViews": "Vistas en producción",
		"projects.architectureViews": "Arquitectura y decisiones",
		"projects.liveSurfaces": "vistas en vivo",
		"projects.liveBadge": "en vivo",
		"projects.buildingBadge": "en construcción",
		"projects.statusLiveChip": "en vivo",
		"projects.statusPrivateChip": "caso privado",
		"projects.code": "código",
		"projects.tryLive": "probar producto en vivo",
		"projects.filterAll": "todos",
		"projects.filterLive": "demos en vivo",
		"projects.filterOpenSource": "código abierto",
		"hero.liveNow": "sistemas en producción",
		"hero.proofLine":
			"592+ pruebas automatizadas · Cero suposiciones entre las reglas de negocio y producción.",
		"nav.soundLabel": "Alternar sonido de interacción",
		"nav.soundOn": "sonido activo",
		"nav.soundOff": "sin sonido",
		"action.copyEmail": "copiar correo",
		"action.copied": "copiado ✓",
		"cmd.placeholder": "Buscar páginas, demos en vivo o acciones...",
		"cmd.empty": "Sin resultados.",
		"cmd.groupDemos": "Demos en vivo",
		"cmd.groupCases": "Casos de estudio",
		"cmd.groupPages": "Navegación",
		"cmd.groupActions": "Acciones rápidas",
		"cmd.hint": "navegar",
		"cmd.close": "cerrar",
		"projects.decisions": "Decisiones técnicas clave",
		"projects.evidence": "Evidencia de ingeniería",
		"projects.stack": "Stack",
		"projects.pauseRotation": "Pausar rotación automática",
		"projects.resumeRotation": "Reanudar rotación automática",
		"projects.previousProject": "Proyecto anterior",
		"projects.nextProject": "Siguiente proyecto",

		"about.badge": "SOBRE MÍ",
		"about.heading": "Escribo código",
		"about.headingAccent": "para que otros puedan mantenerlo",
		"about.p1":
			"Soy estudiante de Ingeniería de Software en la Universidad Pascual Bravo. Lo que más disfruto es la parte del trabajo que muchos saltan: convertir una regla de negocio ambigua en algo que un equipo pueda construir, probar y explicar.",
		"about.p2pre": "Mi base es la ",
		"about.p2cloud": "arquitectura hexagonal",
		"about.p2distributed": "modelado relacional",
		"about.p2and": ", además de ",
		"about.p2dx": "TypeScript y .NET",
		"about.p2post":
			". Me importan las invariantes explícitas, el comportamiento determinista y las pruebas que describen el dominio.",
		"about.p3":
			"He construido y documentado un núcleo de marketplace en .NET 10 con 592 pruebas automatizadas y una plataforma open source de control de alquileres en .NET 10 y TypeScript. Busco un equipo backend donde pueda hacerme cargo de servicios pequeños, revisar código y aprender de sistemas en producción, y donde la comunicación clara importe tanto como el código limpio.",
		"about.competencies": "Competencias Principales",
		"about.skillCloud": "Contenedores y Entorno",
		"about.skillLang": "Lenguajes y Frameworks",
		"about.skillData": "Bases de Datos y ORM",
		"about.skillArch": "Arquitectura y Diseño",
		"about.skillDevops": "Herramientas y Control de Versiones",
		"about.skillMethods": "Pruebas y Calidad",
		"about.skillAI": "Ingeniería asistida por IA",
		"about.workTitle": "Cómo trabajo",
		"about.workLede":
			"La parte del trabajo que no aparece en un repositorio.",
		"about.work1Title": "Comunicación escrita",
		"about.work1Desc":
			"Las decisiones viven en ADRs, READMEs y documentación, no en mi cabeza. Un compañero no debería necesitarme para entender lo que construí.",
		"about.work2Title": "Responsabilidad",
		"about.work2Desc":
			"Llevo un problema de la conversación al despliegue: definir la regla, construirla, probarla y documentarla.",
		"about.work3Title": "Aprendizaje autónomo",
		"about.work3Desc":
			"Aprendí .NET 10, DDD, CQRS y arquitectura hexagonal mientras estudiaba. El código abierto es donde pruebo lo que aprendo.",
		"about.work4Title": "Colaboración",
		"about.work4Desc":
			"Comparto contexto temprano, pido revisión antes de que sea cómodo y mantengo el feedback sobre el código, no sobre la persona.",
		"about.statProjects": "Proyectos Destacados",
		"about.statTests": "Pruebas Automatizadas (Zentric)",
		"about.statRepos": "Repositorios Públicos",
		"about.statOpenSource": "Sistemas Open Source",
		"about.downloadCv": "Descargar CV",
		"about.philosophy": "Filosofía de Ingeniería de Software",
		"about.phil1Title": "Primeros Principios",
		"about.phil2Title": "Confiabilidad Primero",
		"about.phil3Title": "Evidencia Sobre Promesas",
		"about.githubBadge": "ACTIVIDAD EN GITHUB",
		"about.githubTitle": "Constancia verificable",
		"about.githubSummary": "contribuciones en el último año",
		"about.githubSynced": "Sincronizado",
		"about.githubLess": "Menos",
		"about.githubMore": "Más",
		"about.notesBadge": "NOTAS DE ARQUITECTURA",
		"about.notesTitle": "Decisiones en producción",
		"about.notesLede": "Trade-offs reales e invariantes extraídos de mis proyectos actuales.",
		"about.note1Title": "Zentric · Bloqueo atómico de stock por 15 min + Outbox",
		"about.note1Desc":
			"Cómo los handlers CQRS reservan unidades por bodega evitando sobreventa concurrente y guardando eventos en tabla Outbox.",
		"about.note2Title": "Faroo · Reglas de contratos Ley 820 y semáforo de mora",
		"about.note2Desc":
			"Modelado puro de reajustes IPC, cargos programados y conciliación de abonos fuera de los controladores.",
		"about.note3Title": "Negozio · Auth de sesión en Edge + cargas directas a R2",
		"about.note3Desc":
			"Validación por rol en Cloudflare Workers y flujo de imágenes directo hacia almacenamiento de objetos sin saturar cómputo.",

		"exp.badge": "EXPERIENCIA",
		"exp.heading": "Trayectoria de",
		"exp.headingAccent": "crecimiento e impacto",
		"exp.subtitle":
			"Una línea de tiempo de trabajo con clientes, sistemas open source y la formación detrás.",
		"exp.typeWork": "Experiencia",
		"exp.typeEducation": "Educación",
		"exp.typeAchievement": "Logro",
		"exp.more": "Más por venir...",
		"exp.workTitle": "Desarrollador de Software Independiente",
		"exp.workOrg": "Proyectos de clientes y código abierto",
		"exp.workPeriod": "2024 - Presente",
		"exp.workDesc":
			"Construyo sistemas transaccionales para clientes y para código abierto. Zentric: núcleo de marketplace en .NET 10 con Arquitectura Hexagonal, DDD, CQRS, PostgreSQL, Docker, Nginx y 592 pruebas automatizadas. Faroo: plataforma de alquileres con Clean Architecture en .NET 10, React 19, TypeScript, PostgreSQL, Hangfire y AWS S3 para contratos, cobros programados y conciliación de pagos.",
		"exp.eduTitle": "Ingeniería de Software",
		"exp.eduOrg": "Universidad Pascual Bravo",
		"exp.eduPeriod": "2022 - Presente",
		"exp.eduDesc":
			"Cursos de programación orientada a objetos, arquitectura de software, bases de datos relacionales, estructuras de datos y sistemas operativos.",
		"exp.eduTag1": "Ingeniería de Software",
		"exp.eduTag2": "POO y Algoritmos",
		"exp.eduTag3": "Bases de Datos",

		"contact.badge": "CONTACTO",
		"contact.heading": "Construyamos algo",
		"contact.headingAccent": "confiable",
		"contact.subtitle":
			"Abierto a roles backend y full-stack, y a colaboración en código abierto. Ubicado en Medellín (UTC-5), trabajo en remoto.",
		"contact.formTitle": "Empezar un correo",
		"contact.formHint":
			"Esto abre tu aplicación de correo con el mensaje precargado. Nada se envía desde esta página.",
		"contact.labelName": "Nombre",
		"contact.labelEmail": "Correo",
		"contact.labelMessage": "Mensaje",
		"contact.placeholderName": "Tu nombre",
		"contact.placeholderEmail": "tu@correo.com",
		"contact.placeholderMessage":
			"Cuéntame sobre tu proyecto u oportunidad...",
		"contact.openDraft": "Abrir borrador de correo",
		"contact.draftReady": "Borrador de correo listo",
		"contact.draftReadySub":
			"Tu aplicación de correo debería estar abierta. Si no se abrió, escribe a la dirección de abajo o cópiala manualmente.",
		"contact.editDraft": "Editar mensaje",
		"contact.email": "Correo",
		"contact.location": "Medellín, Colombia",
		"contact.availability": "Disponibilidad",
		"contact.availStatus": "Abierto a roles backend",
		"contact.timezone": "Zona Horaria",
		"contact.copyright": "© 2026 David Alexander Machado Alzate",
		"contact.tagline": "Diseñado con claridad. Construido con evidencia.",
		"contact.builtWith": "Desarrollado con ♥",
		"contact.openGmail": "escribir en gmail",
		"contact.github": "GitHub",
		"contact.linkedin": "LinkedIn",

		"meta.projects": "Proyectos — David Machado",
		"meta.gallery": "Galería — David Machado",
		"meta.about": "Sobre mí — David Machado",
		"nav.pond": "pond",
		"nav.projects": "proyectos",
		"nav.gallery": "galería",
		"nav.sayHi": "saluda",
		"nav.lamp": "cambiar la luz",
		"projects.viewCase": "ver proyecto",
		"game.figure.fish": "rompe el cardumen",
		"game.figure.shark": "rompe el tiburón",
		"game.figure.manta": "rompe la mantarraya",
		"game.figure.kraken": "rompe el kraken",
		"game.figure.tide": "rompe la marea",
		"game.power.multi": "2× bolas",
		"game.power.wide": "ancha",
		"game.power.drone": "dron volando",
		"game.start": "pulsa espacio",
		"game.score": "puntos",
		"game.level": "nivel",
		"game.win": "superado",
		"game.lose": "fin del juego",
		"game.a11y":
			"Minijuego rompe el cardumen. Haz clic o pulsa espacio para lanzar la bola, las flechas mueven la pala.",
		"projects.scroll": "desliza",
		"projects.allRepos": "todos los repositorios",
		"projects.allReposLede": "El resto del trabajo público vive en GitHub.",
		"projects.back": "todos los proyectos",
		"projects.next": "siguiente proyecto",
		"projects.previous": "anterior",
		"projects.caseStudy": "caso de estudio",
		"projects.year": "Año",
		"projects.role": "Rol",
		"projects.status": "Estado",
		"projects.links": "Enlaces",
		"projects.roleValue": "Ingeniería backend, arquitectura, pruebas",
		"projects.notFound": "Este proyecto no existe.",
		"gallery.badge": "GALERÍA",
		"gallery.heading": "Certificaciones y credenciales",
		"gallery.lede":
			"Credenciales que estoy preparando u obteniendo, con el estado honesto de cada una. Sin insignias que no haya obtenido.",
		"gallery.credentials": "credenciales",
		"gallery.status": "en curso",
		"gallery.statusInProgress": "en curso",
		"gallery.statusIssued": "emitida",
		"gallery.credential": "verificar credencial",
		"gallery.note":
			"Las credenciales emitidas enlazarán a su página de verificación cuando estén disponibles.",
		"about.education": "Formación",
		"about.educationValue":
			"Ingeniería de Software, Universidad Pascual Bravo",
		"about.educationMeta": "2022 — presente",
		"about.contactTitle": "Construyamos algo confiable",
		"notFound.badge": "404",
		"notFound.heading": "Esta página no está en el estanque.",
		"notFound.lede": "El enlace puede ser viejo, o la página se movió.",
		"notFound.cta": "Volver al estanque",

		"a11y.skipToContent": "Ir al contenido",
		"a11y.mobileMenu": "Menú de navegación móvil",
		"a11y.backToTop": "Volver arriba",
	},

	pt: {
		"meta.title":
			"David Machado — Engenheiro de Software Backend (.NET e TypeScript)",
		"meta.description":
			"Engenheiro de software backend em Medellín, Colômbia. .NET/C# e TypeScript, arquitetura hexagonal, PostgreSQL, Docker e testes automatizados. Trabalho open source com repositórios públicos.",

		"nav.work": "Projetos",
		"nav.about": "Sobre",
		"nav.experience": "Experiência",
		"nav.contact": "Contato",
		"nav.cta": "Entre em contato",
		"nav.openMenu": "Abrir menu",
		"nav.closeMenu": "Fechar menu",
		"nav.language": "Idioma",
		"nav.theme": "Tema",
		"nav.translateSite": "Traduzir site",

		"mobile.location": "Localização",
		"mobile.email": "Email",
		"mobile.language": "Idioma",

		"hero.available": "Disponível para oportunidades",
		"hero.availableShort": "Disponível",
		"hero.subtitle1": "Engenheiro de Software Backend",
		"hero.subtitle2": "Projeto sistemas, não só endpoints",
		"hero.subtitle3": "Arquitetura limpa · Integridade de dados",
		"hero.subtitle4": "Documentado, testado, transferível",
		"hero.descPre": "Transformo ",
		"hero.descCloud": "regras de negócio confusas",
		"hero.descMiddle": " em ",
		"hero.descDistributed": "software em que o time pode confiar",
		"hero.descAnd": ", e deixo ",
		"hero.descDX": "testes, documentação e decisões",
		"hero.descPost": " para que continue assim.",
		"hero.ctaWork": "Ver meus projetos",
		"hero.ctaContact": "Entre em contato",

		"projects.badge": "PROJETOS EM DESTAQUE",
		"projects.heading": "Trabalho selecionado e",
		"projects.headingAccent": "sistemas verificáveis",
		"projects.subtitle":
			"Sistemas backend e de dados com repositórios públicos, decisões documentadas e suítes de testes que você pode inspecionar.",
		"projects.viewAll": "Ver todos os repositórios no GitHub",
		"projects.demo": "demo",
		"projects.source": "Repositório GitHub",
		"projects.details": "Arquitetura e detalhes",
		"projects.closeModal": "Fechar janela (Esc)",
		"projects.statusOpenSource": "Código aberto",
		"projects.statusPrivate": "Estudo privado",
		"projects.statusBuilding": "Em construção · Q1 2027",
		"projects.privateCase": "Estudo de caso privado",
		"projects.openRepo": "Abrir repositório",
		"projects.requestWalkthrough": "Solicitar apresentação",
		"projects.overview": "Visão geral do projeto",
		"projects.liveViews": "Telas em produção",
		"projects.architectureViews": "Arquitetura e decisões",
		"projects.liveSurfaces": "telas ao vivo",
		"projects.liveBadge": "ao vivo",
		"projects.buildingBadge": "em construção",
		"projects.statusLiveChip": "ao vivo",
		"projects.statusPrivateChip": "estudo privado",
		"projects.code": "código",
		"projects.tryLive": "testar produto ao vivo",
		"projects.filterAll": "todos",
		"projects.filterLive": "demos ao vivo",
		"projects.filterOpenSource": "código aberto",
		"hero.liveNow": "sistemas em produção",
		"hero.proofLine":
			"592+ testes automatizados · Zero suposições entre regras de domínio e produção.",
		"nav.soundLabel": "Alternar som de interação",
		"nav.soundOn": "som ligado",
		"nav.soundOff": "sem som",
		"action.copyEmail": "copiar email",
		"action.copied": "copiado ✓",
		"cmd.placeholder": "Buscar páginas, demos ao vivo ou ações...",
		"cmd.empty": "Nenhum resultado.",
		"cmd.groupDemos": "Demos ao vivo",
		"cmd.groupCases": "Estudos de caso",
		"cmd.groupPages": "Navegação",
		"cmd.groupActions": "Ações rápidas",
		"cmd.hint": "navegar",
		"cmd.close": "fechar",
		"projects.decisions": "Decisões técnicas principais",
		"projects.evidence": "Evidência de engenharia",
		"projects.stack": "Stack",
		"projects.pauseRotation": "Pausar rotação automática",
		"projects.resumeRotation": "Retomar rotação automática",
		"projects.previousProject": "Projeto anterior",
		"projects.nextProject": "Próximo projeto",

		"about.badge": "SOBRE MIM",
		"about.heading": "Escrevo código",
		"about.headingAccent": "para que outras pessoas possam mantê-lo",
		"about.p1":
			"Sou estudante de Engenharia de Software na Universidad Pascual Bravo. O que mais gosto é da parte do trabalho que muitos pulam: transformar uma regra de negócio ambígua em algo que o time possa construir, testar e explicar.",
		"about.p2pre": "Minha base é a ",
		"about.p2cloud": "arquitetura hexagonal",
		"about.p2distributed": "modelagem relacional",
		"about.p2and": ", além de ",
		"about.p2dx": "TypeScript e .NET",
		"about.p2post":
			". Valorizo invariantes explícitas, comportamento determinístico e testes que descrevem o domínio.",
		"about.p3":
			"Construí e documentei um núcleo de marketplace em .NET 10 com 592 testes automatizados e uma plataforma open source de controle de aluguéis em .NET 10 e TypeScript. Busco uma equipe backend onde possa assumir serviços pequenos, revisar código e aprender com sistemas em produção, e onde a comunicação clara importe tanto quanto o código limpo.",
		"about.competencies": "Competências Principais",
		"about.skillCloud": "Contêineres e Ambiente",
		"about.skillLang": "Linguagens e Frameworks",
		"about.skillData": "Bancos de Dados e ORM",
		"about.skillArch": "Arquitetura e Design",
		"about.skillDevops": "Ferramentas e Controle de Versão",
		"about.skillMethods": "Testes e Qualidade",
		"about.skillAI": "Engenharia assistida por IA",
		"about.workTitle": "Como eu trabalho",
		"about.workLede":
			"A parte do trabalho que não aparece em um repositório.",
		"about.work1Title": "Comunicação escrita",
		"about.work1Desc":
			"As decisões vivem em ADRs, READMEs e documentação, não na minha cabeça. Um colega não deveria precisar de mim para entender o que construí.",
		"about.work2Title": "Responsabilidade",
		"about.work2Desc":
			"Levo um problema da conversa ao deploy: definir a regra, construir, testar e documentar.",
		"about.work3Title": "Aprendizado autônomo",
		"about.work3Desc":
			"Aprendi .NET 10, DDD, CQRS e arquitetura hexagonal enquanto estudava. O código aberto é onde testo o que aprendo.",
		"about.work4Title": "Colaboração",
		"about.work4Desc":
			"Compartilho contexto cedo, peço revisão antes de ser confortável e mantenho o feedback sobre o código, não sobre a pessoa.",
		"about.statProjects": "Projetos em Destaque",
		"about.statTests": "Testes Automatizados (Zentric)",
		"about.statRepos": "Repositórios Públicos",
		"about.statOpenSource": "Sistemas Open Source",
		"about.downloadCv": "Baixar CV",
		"about.philosophy": "Filosofia de Engenharia de Software",
		"about.phil1Title": "Primeiros Princípios",
		"about.phil2Title": "Confiabilidade Primeiro",
		"about.phil3Title": "Evidência Acima de Promessas",
		"about.githubBadge": "ATIVIDADE NO GITHUB",
		"about.githubTitle": "Constância verificável",
		"about.githubSummary": "contribuições no último ano",
		"about.githubSynced": "Sincronizado",
		"about.githubLess": "Menos",
		"about.githubMore": "Mais",
		"about.notesBadge": "NOTAS DE ARQUITETURA",
		"about.notesTitle": "Decisões em produção",
		"about.notesLede": "Trade-offs reais e invariantes extraídos dos sistemas construídos.",
		"about.note1Title": "Zentric · Bloqueio atômico de estoque por 15 min + Outbox",
		"about.note1Desc":
			"Como handlers CQRS reservam unidades por depósito sem sobrevenda concorrente e registram eventos em tabela Outbox.",
		"about.note2Title": "Faroo · Regras de contrato Lei 820 e semáforo de atraso",
		"about.note2Desc":
			"Modelagem de reajustes, cobranças agendadas e conciliação no domínio em vez de lógica espalhada em controladores.",
		"about.note3Title": "Negozio · Auth de sessão no Edge + envio direto para R2",
		"about.note3Desc":
			"Verificação por papel em Cloudflare Workers combinada com fluxo direto de mídia para object storage.",

		"exp.badge": "EXPERIÊNCIA",
		"exp.heading": "Jornada de",
		"exp.headingAccent": "crescimento e impacto",
		"exp.subtitle":
			"Uma linha do tempo de trabalho com clientes, sistemas open source e a formação por trás.",
		"exp.typeWork": "Experiência",
		"exp.typeEducation": "Educação",
		"exp.typeAchievement": "Conquista",
		"exp.more": "Mais por vir...",
		"exp.workTitle": "Desenvolvedor de Software Independente",
		"exp.workOrg": "Projetos de clientes e código aberto",
		"exp.workPeriod": "2024 - Presente",
		"exp.workDesc":
			"Construo sistemas transacionais para clientes e para código aberto. Zentric: núcleo de marketplace em .NET 10 com Arquitetura Hexagonal, DDD, CQRS, PostgreSQL, Docker, Nginx e 592 testes automatizados. Faroo: plataforma de aluguéis com Clean Architecture em .NET 10, React 19, TypeScript, PostgreSQL, Hangfire e AWS S3 para contratos, cobranças programadas e conciliação de pagamentos.",
		"exp.eduTitle": "Engenharia de Software",
		"exp.eduOrg": "Universidad Pascual Bravo",
		"exp.eduPeriod": "2022 - Presente",
		"exp.eduDesc":
			"Disciplinas de programação orientada a objetos, arquitetura de software, bancos de dados relacionais, estruturas de dados e sistemas operacionais.",
		"exp.eduTag1": "Engenharia de Software",
		"exp.eduTag2": "POO e Algoritmos",
		"exp.eduTag3": "Bancos de Dados",

		"contact.badge": "ENTRE EM CONTATO",
		"contact.heading": "Vamos construir algo",
		"contact.headingAccent": "confiável",
		"contact.subtitle":
			"Aberto a vagas backend e full-stack, e a colaboração em código aberto. Baseado em Medellín (UTC-5), trabalho remotamente.",
		"contact.formTitle": "Iniciar um email",
		"contact.formHint":
			"Isso abre seu aplicativo de email com a mensagem preenchida. Nada é enviado a partir desta página.",
		"contact.labelName": "Nome",
		"contact.labelEmail": "Email",
		"contact.labelMessage": "Mensagem",
		"contact.placeholderName": "Seu nome",
		"contact.placeholderEmail": "seu@email.com",
		"contact.placeholderMessage":
			"Conte-me sobre seu projeto ou oportunidade...",
		"contact.openDraft": "Abrir rascunho de email",
		"contact.draftReady": "Rascunho de email pronto",
		"contact.draftReadySub":
			"Seu aplicativo de email deve estar aberto. Se não abriu, escreva para o endereço abaixo ou copie manualmente.",
		"contact.editDraft": "Editar mensagem",
		"contact.email": "Email",
		"contact.location": "Medellín, Colômbia",
		"contact.availability": "Disponibilidade",
		"contact.availStatus": "Aberto a vagas backend",
		"contact.timezone": "Fuso Horário",
		"contact.copyright": "© 2026 David Alexander Machado Alzate",
		"contact.tagline": "Projetado com clareza. Construído com evidência.",
		"contact.builtWith": "Desenvolvido com ♥",
		"contact.openGmail": "escrever no gmail",
		"contact.github": "GitHub",
		"contact.linkedin": "LinkedIn",

		"meta.projects": "Projetos — David Machado",
		"meta.gallery": "Galeria — David Machado",
		"meta.about": "Sobre — David Machado",
		"nav.pond": "pond",
		"nav.projects": "projetos",
		"nav.gallery": "galeria",
		"nav.sayHi": "diga oi",
		"nav.lamp": "trocar a luz",
		"projects.viewCase": "ver projeto",
		"game.figure.fish": "quebra o cardume",
		"game.figure.shark": "quebra o tubarão",
		"game.figure.manta": "quebra a arraia",
		"game.figure.kraken": "quebra o polvo",
		"game.figure.tide": "quebra a maré",
		"game.power.multi": "2× bolas",
		"game.power.wide": "larga",
		"game.power.drone": "drone voando",
		"game.start": "aperte espaço",
		"game.score": "pontos",
		"game.level": "nível",
		"game.win": "superado",
		"game.lose": "fim de jogo",
		"game.a11y":
			"Minijogo quebra o cardume. Clique ou aperte espaço para lançar a bola, as setas movem a raquete.",
		"projects.scroll": "role",
		"projects.allRepos": "todos os repositórios",
		"projects.allReposLede": "O resto do trabalho público está no GitHub.",
		"projects.back": "todos os projetos",
		"projects.next": "próximo projeto",
		"projects.previous": "anterior",
		"projects.caseStudy": "estudo de caso",
		"projects.year": "Ano",
		"projects.role": "Papel",
		"projects.status": "Status",
		"projects.links": "Links",
		"projects.roleValue": "Engenharia backend, arquitetura, testes",
		"projects.notFound": "Este projeto não existe.",
		"gallery.badge": "GALERIA",
		"gallery.heading": "Certificações e credenciais",
		"gallery.lede":
			"Credenciais que estou estudando ou conquistando, com o status honesto de cada uma. Sem selos que não conquistei.",
		"gallery.credentials": "credenciais",
		"gallery.status": "em andamento",
		"gallery.statusInProgress": "em andamento",
		"gallery.statusIssued": "emitida",
		"gallery.credential": "verificar credencial",
		"gallery.note":
			"As credenciais emitidas terão link para a página de verificação quando disponíveis.",
		"about.education": "Formação",
		"about.educationValue":
			"Engenharia de Software, Universidad Pascual Bravo",
		"about.educationMeta": "2022 — presente",
		"about.contactTitle": "Vamos construir algo confiável",
		"notFound.badge": "404",
		"notFound.heading": "Esta página não está no lago.",
		"notFound.lede": "O link pode ser antigo, ou a página mudou.",
		"notFound.cta": "Voltar ao lago",

		"a11y.skipToContent": "Ir para o conteúdo",
		"a11y.mobileMenu": "Menu de navegação móvel",
		"a11y.backToTop": "Voltar ao topo",
	},
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

export function t(language: Language, key: TranslationKey): string {
	return translations[language]?.[key] ?? translations.en[key] ?? key;
}
