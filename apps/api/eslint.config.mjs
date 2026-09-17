import { globalIgnores } from "eslint/config";
import { nodeConfig } from "@keydown/eslint-config/node";

export default [...nodeConfig, globalIgnores(["dist/**"])];
