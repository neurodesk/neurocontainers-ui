import { CATEGORIES } from "@/components/common";
import { CategoriesSchema } from "@/lib/zodSchema";

describe("category registry", () => {
    it("accepts domain-specific categories in CategoriesSchema", () => {
        const expectedCategories = [
            "preclinical imaging",
            "molecular imaging",
            "digital pathology",
            "optical imaging",
            "geospatial",
            "climate data",
            "fetal imaging",
        ];

        expect(CategoriesSchema.parse(expectedCategories)).toEqual(expectedCategories);
    });

    it("rejects an unregistered category", () => {
        expect(CategoriesSchema.safeParse(["unregistered category"]).success).toBe(false);
    });

    it("defines a non-empty description and hex color for every registered category", () => {
        const entries = Object.entries(CATEGORIES);
        expect(entries.length).toBeGreaterThan(0);

        for (const [name, meta] of entries) {
            expect(name.trim().length).toBeGreaterThan(0);
            expect(meta.description.trim().length).toBeGreaterThan(0);
            expect(meta.color).toMatch(/^#[0-9a-fA-F]{6}$/);
        }
    });
});
