import { convertStructuredReadmeToText, normalizeStructuredReadme } from "@/components/common";

describe("structured readme normalization", () => {
    it("fills missing structured readme fields with empty strings", () => {
        expect(
            normalizeStructuredReadme({
                description: "Tool description",
            })
        ).toEqual({
            description: "Tool description",
            example: "",
            documentation: "",
            citation: "",
        });
    });

    it("formats structured readme sections with version placeholders and trims optional fields", () => {
        const readme = convertStructuredReadmeToText(
            {
                description: " Tool description ",
                example: " run-tool --help ",
                documentation: undefined as unknown as string,
                citation: "Author et al., 2025",
            },
            "example-tool",
            "1.0.0"
        );

        expect(readme).toContain("## example-tool/{{ context.version }} ##");
        expect(readme).toContain("\nTool description\n");
        expect(readme).toContain("```\nrun-tool --help\n```");
        expect(readme).toContain("More documentation can be found here: \n");
        expect(readme).toContain("```\nAuthor et al., 2025\n```");
        expect(readme).not.toContain("{% raw %}");
        expect(readme).toContain("To run container outside of this environment: ml example-tool/{{ context.version }}");
    });

    it("wraps citation text containing Jinja2 syntax in raw blocks", () => {
        const readme = convertStructuredReadmeToText(
            {
                description: "Description",
                example: "run-tool",
                documentation: "https://example.org",
                citation: "@article{{ key }}",
            },
            "example-tool",
            "1.0.0"
        );

        expect(readme).toContain("{% raw %}");
        expect(readme).toContain("{% endraw %}");
    });
});
