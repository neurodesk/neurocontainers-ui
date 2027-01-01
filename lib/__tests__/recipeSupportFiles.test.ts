import type { ContainerRecipe } from "@/components/common";
import {
    buildValidationSupportFiles,
    collectRecipeSupportFiles,
} from "@/lib/recipeSupportFiles";

describe("recipe support file collection", () => {
    const recipe: ContainerRecipe = {
        name: "brainager",
        version: "2.1.0",
        architectures: ["x86_64"],
        categories: ["structural imaging"],
        build: {
            kind: "neurodocker",
            "base-image": "ubuntu:24.04",
            "pkg-manager": "apt",
            directives: [
                {
                    file: {
                        name: "declared-script",
                        filename: "scripts/declared.sh",
                    },
                },
                {
                    copy: "dependencies.R /opt",
                },
                {
                    copy: "declared-script /usr/local/bin/declared-script",
                },
                {
                    group: [
                        {
                            copy: ["nested/helper.sh", "/opt/helper.sh"],
                        },
                        {
                            copy: ["{{ get_file(\"download\") }}", "/tmp/download"],
                        },
                    ],
                },
            ],
        },
    };

    it("collects local support files needed for browser validation", () => {
        expect(collectRecipeSupportFiles(recipe)).toEqual([
            "dependencies.R",
            "nested/helper.sh",
            "scripts/declared.sh",
        ]);
    });

    it("creates placeholder files and a validation warning", () => {
        const result = buildValidationSupportFiles(recipe);

        expect(Object.keys(result.files)).toEqual([
            "dependencies.R",
            "nested/helper.sh",
            "scripts/declared.sh",
        ]);
        expect(result.files["dependencies.R"]).toContain("Source path: dependencies.R");
        expect(result.warnings).toHaveLength(1);
        expect(result.warnings[0]).toContain("placeholder files");
    });

    it("ignores absolute paths, parent traversal, templated paths, and top-level declared files", () => {
        const filteredRecipe: ContainerRecipe = {
            name: "safe-paths",
            version: "1.0.0",
            architectures: ["x86_64"],
            files: [{ name: "top-level-asset", url: "https://example.org/asset.tar.gz" }],
            build: {
                kind: "neurodocker",
                "base-image": "ubuntu:24.04",
                "pkg-manager": "apt",
                directives: [
                    { copy: "/etc/hosts /tmp/hosts" },
                    { copy: "../secret.txt /tmp/secret.txt" },
                    { copy: "C:\\Windows\\system.ini /tmp/system.ini" },
                    { copy: "top-level-asset /opt/asset.tar.gz" },
                    { file: { name: "templated", filename: "{{ context.version }}/run.sh" } },
                ],
            },
        };

        expect(collectRecipeSupportFiles(filteredRecipe)).toEqual([]);
        expect(buildValidationSupportFiles(filteredRecipe)).toEqual({
            files: {},
            warnings: [],
        });
    });
});
