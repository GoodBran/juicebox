import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "juicebox",
		compatibilityDate: "2026-11-01",
		workersDev: true,
		assets: { notFoundHandling: "single-page-application" },
		domains: [
			"juicebox.goodbran.com",
		],
	},
});
