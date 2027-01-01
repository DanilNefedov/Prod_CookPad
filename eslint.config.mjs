import next from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const NEW_CODE = [
    "app/(site)/**/*.{ts,tsx}",
    "app/_providers/**/*.{ts,tsx}",
    "features/**/*.{ts,tsx}",
    "screens/**/*.{ts,tsx}",
    "shared/**/*.{ts,tsx}",
];

// Code written before the restructuring. Remove a folder from here when it is rewritten.
const OLD_CODE = [
    "app/(authorization)/**",
    "app/(main)/**",
    "app/api/**",
    "app/components/**",
    "app/helpers/**",
    "app/hooks/**",
    "app/lib/**",
    "app/models/**",
    "app/services/**",
    "app/utils/**",
    "app/*.{ts,tsx}",
    "config/**",
    "state/**",
    "*.ts",
];

// Folder: what it must not import.
const FORBIDDEN_IMPORTS = {
    shared: ["@/features/**", "@/screens/**", "@/app/**"],
    "features/auth": ["@/features/**", "@/screens/**", "@/app/**"],
    "features/recipes": ["@/features/**", "@/screens/**", "@/app/**"],
    "features/shopping-list": [
        "@/features/feed/**",
        "@/features/cooking/**",
        "@/screens/**",
        "@/app/**",
    ],
    "features/feed": [
        "@/features/shopping-list/**",
        "@/features/cooking/**",
        "@/screens/**",
        "@/app/**",
    ],
    "features/cooking": ["@/screens/**", "@/app/**"],
    screens: ["@/app/**", "@/features/*/model", "@/features/*/service"],
    "app/api": ["mongoose", "@/features/*/model"],
};

const layers = Object.entries(FORBIDDEN_IMPORTS).map(([folder, group]) => ({
    files: [`${folder}/**/*.{ts,tsx}`],
    rules: {
        "no-restricted-imports": [
            "error",
            {
                patterns: [
                    { group, message: `${folder} must not depend on this. See the code rules.` },
                    { group: ["../../*"], message: "Use a path from @/." },
                ],
            },
        ],
    },
}));

const config = [
    ...next,
    ...nextTs,
    {
        files: NEW_CODE,
        rules: {
            "no-console": "error",
            "max-lines": ["error", 300],
            "max-lines-per-function": [
                "error",
                { max: 80, skipComments: true, skipBlankLines: true },
            ],
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/consistent-type-definitions": ["error", "type"],
            "@typescript-eslint/consistent-type-imports": [
                "error",
                { fixStyle: "inline-type-imports" },
            ],
            "no-restricted-globals": ["error", { name: "fetch", message: "Use RTK Query." }],
            "no-restricted-syntax": [
                "error",
                { selector: "TSEnumDeclaration", message: "Use an `as const` object." },
                {
                    selector: "Literal[value=/#[0-9a-fA-F]{3,8}$/]",
                    message: "Take colours from the theme.",
                },
            ],
        },
    },
    ...layers,
    {
        files: OLD_CODE,
        linterOptions: { reportUnusedDisableDirectives: "off" },
        rules: {
            "no-restricted-imports": "off",
            "prefer-const": "off",
            "react/no-unescaped-entities": "off",
            "react-hooks/exhaustive-deps": "off",
            "react-hooks/set-state-in-effect": "off",
            "react-hooks/use-memo": "off",
            "@typescript-eslint/no-empty-object-type": "off",
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-require-imports": "off",
            "@typescript-eslint/no-unused-vars": "off",
        },
    },
    { files: ["shared/theme/**"], rules: { "no-restricted-syntax": "off" } },
    // Module augmentation works only with interfaces
    {
        files: ["**/*.d.ts"],
        rules: { "@typescript-eslint/consistent-type-definitions": "off" },
    },
    { files: ["shared/server/errors.ts"], rules: { "no-console": "off" } },
    { files: ["features/*/api.ts"], rules: { "max-lines-per-function": "off" } },
    {
        files: ["**/*.test.{ts,tsx}"],
        rules: { "no-restricted-imports": "off", "max-lines-per-function": "off" },
    },
];

export default config;
