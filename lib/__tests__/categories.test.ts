import { CATEGORIES } from "@/components/common";
import { CategoriesSchema } from "@/lib/zodSchema";

describe("category registry", () => {
    it.each(Object.keys(CATEGORIES))("accepts the selectable category %s", (category) => {
        expect(CategoriesSchema.parse([category])).toEqual([category]);
    });

    it("accepts preclinical imaging and molecular imaging categories", () => {
        expect(CategoriesSchema.parse(["preclinical imaging", "molecular imaging"])).toEqual([
            "preclinical imaging",
            "molecular imaging",
        ]);
    });

    it("accepts digital pathology and optical imaging categories", () => {
        expect(CategoriesSchema.parse(["digital pathology", "optical imaging"])).toEqual([
            "digital pathology",
            "optical imaging",
        ]);
    });

    it("accepts geospatial and climate data categories", () => {
        expect(CategoriesSchema.parse(["geospatial", "climate data"])).toEqual(["geospatial", "climate data"]);
    });

    it("accepts fetal imaging category", () => {
        expect(CategoriesSchema.parse(["fetal imaging"])).toEqual(["fetal imaging"]);
    });

    it("rejects an unregistered category", () => {
        expect(CategoriesSchema.safeParse(["unregistered category"]).success).toBe(false);
    });
});
