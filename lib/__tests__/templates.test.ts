import { TEMPLATES, getTemplateById } from "@/lib/templates";
import {
    PYTHON_PACKAGE_TEMPLATE,
    extractRepoName,
    validateContainerName,
    validateGitHubUrl,
} from "@/components/templates/pythonPackage";
import { R_PACKAGE_TEMPLATE, validateRPackageName } from "@/components/templates/rPackage";
import { START_FROM_SCRATCH_TEMPLATE } from "@/components/templates/startFromScratch";
import { setZenodoLicenses } from "@/lib/zenodoLicenses";
import { zenodoLicenseFixture } from "@/jest.mocks/zenodoLicenses";
import { validateContainerRecipe } from "@/lib/zodSchema";

describe("guided tour templates", () => {
    beforeEach(() => setZenodoLicenses(zenodoLicenseFixture));
    afterAll(() => setZenodoLicenses(null));

    it("resolves each registered template by ID and returns undefined for unknown IDs", () => {
        const ids = TEMPLATES.map((template) => template.id);
        expect(ids).toEqual(["python-package", "r-package", "start-from-scratch"]);

        for (const id of ids) {
            expect(getTemplateById(id)?.id).toBe(id);
        }
        expect(getTemplateById("nonexistent-template")).toBeUndefined();
    });

    it("generates a schema-valid Python package recipe with conda, pip, and deploy directives", () => {
        const recipe = PYTHON_PACKAGE_TEMPLATE.generateRecipe({
            githubUrl: "https://github.com/neurodesk/my-tool",
            containerName: "mytool",
            version: "1.2.0",
            pythonVersion: "3.12",
            license: { license: "MIT" },
            description: "Neuroimaging Python tool",
            additionalPipPackages: ["nibabel", "scipy"],
            condaPackages: ["numpy"],
            deployBins: ["mytool-cli"],
            categories: ["functional imaging"],
        });

        const validation = validateContainerRecipe(recipe);
        expect(validation.success).toBe(true);

        const miniconda = recipe.build.directives.find((d) => "template" in d);
        expect(miniconda).toEqual({
            template: {
                name: "miniconda",
                version: "latest",
                conda_install: "python=3.12 numpy",
                pip_install: "git+https://github.com/neurodesk/my-tool nibabel scipy",
            },
        });
        expect(recipe.build.directives).toContainEqual({ deploy: { bins: ["mytool-cli"] } });
        expect(recipe.readme).toContain("## mytool/{{ context.version }} ##");
        expect(recipe.readme).toContain("Neuroimaging Python tool");
    });

    it("generates a schema-valid R package recipe with normalized owner/repo and CRAN/Bioc installs", () => {
        const recipe = R_PACKAGE_TEMPLATE.generateRecipe({
            githubUrl: "https://github.com/neurodesk/MyRTool.git",
            containerName: "myrtool",
            rPackageName: "MyRTool",
            version: "2.0.0",
            license: { license: "GPL-3.0-only" },
            description: "Statistical R package",
            systemPackages: ["libcurl4-openssl-dev"],
            cranPackages: ["ggplot2"],
            biocPackages: ["GenomicRanges"],
            deployBins: ["run-analysis.R"],
            categories: ["statistics"],
        });

        const validation = validateContainerRecipe(recipe);
        expect(validation.success).toBe(true);

        expect(recipe.build.directives[0]).toEqual({ install: ["libcurl4-openssl-dev"] });
        expect(recipe.build.directives[1]).toEqual({ install: ["r-base", "r-base-dev"] });

        const runDirective = recipe.build.directives.find((d) => "run" in d);
        expect(runDirective && "run" in runDirective ? runDirective.run : []).toEqual([
            expect.stringContaining("install.packages(mis, dependencies = TRUE)"),
            expect.stringContaining("BiocManager::install(mis"),
            expect.stringContaining("remotes::install_github('neurodesk/MyRTool'"),
        ]);
        expect(recipe.build.directives).toContainEqual({ deploy: { bins: ["run-analysis.R"] } });
    });

    it("generates a schema-valid start-from-scratch recipe with default deploy and test directives", () => {
        const recipe = START_FROM_SCRATCH_TEMPLATE.generateRecipe({
            containerName: "customtool",
            version: "0.5.0",
            description: "Custom container",
            categories: ["workflows"],
        });

        const validation = validateContainerRecipe(recipe);
        expect(validation.success).toBe(true);
        expect(recipe.build.directives).toEqual([
            { deploy: { path: [], bins: [] } },
            { test: { name: "Simple Deploy Bins/Path Test", builtin: "test_deploy.sh" } },
        ]);
    });

    it("validates template inputs and extracts normalized repository names", () => {
        expect(validateGitHubUrl("https://github.com/neurodesk/neurocontainers")).toBeNull();
        expect(validateGitHubUrl("https://gitlab.com/neurodesk/neurocontainers")).not.toBeNull();
        expect(validateGitHubUrl("https://github.com/neurodesk")).not.toBeNull();

        expect(validateContainerName("fmriprep24")).toBeNull();
        expect(validateContainerName("a")).not.toBeNull();
        expect(validateContainerName("My-Tool")).not.toBeNull();

        expect(validateRPackageName("neuro.stats2")).toBeNull();
        expect(validateRPackageName("2fast")).not.toBeNull();
        expect(validateRPackageName("bad_name")).not.toBeNull();

        expect(extractRepoName("https://github.com/neurodesk/My-Tool_v2.git")).toBe("mytoolv2");
        expect(extractRepoName("not-a-github-url")).toBe("mypackage");
    });
});
