const mockPackages = [
    { name: "git", description: "fast, scalable, distributed revision control system" },
    { name: "git-lfs", description: "Git Large File Storage extension" },
    { name: "gitk", description: "fast, scalable, distributed revision control system (revision tree visualizer)" },
    { name: "libgit2-dev", description: "low-level Git library development files" },
    { name: "magit", description: "Emacs interface for git repositories" },
    { name: "tig", description: "ncurses-based text-mode interface for Git" },
    { name: "curl", description: "command line tool for transferring data with URL syntax" },
];

jest.mock("@/lib/packages/ubuntu_noble_amd64.json", () => ({
    __esModule: true,
    default: mockPackages,
}));

import {
    loadPackageDatabase,
    searchPackages,
    searchPackagesSync,
} from "@/lib/packages";

describe("packages", () => {
    it("throws when searchPackagesSync is called before the database is loaded", () => {
        expect(() => searchPackagesSync("git")).toThrow("Package database not loaded");
    });

    it("ranks exact name matches ahead of prefix, substring, and description matches without duplicates", async () => {
        const results = await searchPackages("git");

        expect(results.map((pkg) => pkg.name)).toEqual([
            "git",        // exact match
            "git-lfs",    // prefix match
            "gitk",       // prefix match
            "libgit2-dev", // substring match
            "magit",      // substring match
            "tig",        // description-only match
        ]);
    });

    it("matches case-insensitively, enforces the result limit, and requires at least 2 characters", async () => {
        expect((await searchPackages("GIT", 2)).map((pkg) => pkg.name)).toEqual([
            "git",
            "git-lfs",
        ]);
        expect(await searchPackages("g")).toEqual([]);
        expect(await searchPackages("")).toEqual([]);
    });

    it("supports synchronous search after loadPackageDatabase resolves and caches the loaded list", async () => {
        const first = await loadPackageDatabase();
        const second = await loadPackageDatabase();

        expect(first).toBe(second);
        expect(searchPackagesSync("curl").map((pkg) => pkg.name)).toEqual(["curl"]);
    });
});
