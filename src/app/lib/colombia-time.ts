/**
 * Formats the current local time in Medellín (UTC-5) for recruiter timezone clarity.
 */
export function formatMedellinTime(date: Date = new Date()): string {
	try {
		const parts = new Intl.DateTimeFormat("en-GB", {
			timeZone: "America/Bogota",
			hour: "2-digit",
			minute: "2-digit",
			hour12: false,
		}).format(date);
		return `${parts} cot`;
	} catch {
		return "utc-5";
	}
}
