import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });
const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript")];
const generatedFiles = { ignores: [".next/**", "next-env.d.ts"] };
const config = [...eslintConfig, generatedFiles];

export default config;
