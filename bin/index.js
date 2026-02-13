#!/usr/bin/env node
import { runCLI, listTemplates } from "../src/cli.js";
import updateProject from "../src/update.js";

const args = process.argv.slice(2);

if (args.includes("--list")) {
    listTemplates();
    process.exit(0);
}

if (args[0] === "update") {
    updateProject(args[1]);
    process.exit(0);
}

runCLI();
