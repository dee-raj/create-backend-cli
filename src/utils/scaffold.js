import fs from "fs-extra";
import path from "path";
import ora from "ora";
import inquirer from "inquirer";
import chalk from "chalk";
import { execa } from "execa";

import { repoMap } from "../config/repoMap.js";
import { generateEnv } from "./env.js";
import { installDependencies } from "./installer.js";
import { ensureGitInstalled, initGit } from "./git.js";

async function type(text, color = chalk.white, delay = 8) {
    for (let char of text) {
        process.stdout.write(color(char));
        await new Promise(res => setTimeout(res, delay));
    }
    process.stdout.write("\n");
};

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function cloneTemplate(repoString, folder) {
    // Check if it's a URL or a local path
    if (repoString.startsWith("http")) {
        const spinner = ora("Cloning template...").start();
        try {
            let [url, branch] = repoString.split("|");
            const args = ["clone", url, folder];
            if (branch) args.splice(1, 0, "-b", branch, "--single-branch");

            await execa("git", args);
            spinner.succeed("Repository cloned successfully");
            return true;
        } catch (err) {
            spinner.fail("Clone failed");
            console.log(chalk.red(err.message));
            return false;
        }
    } else {
        // Local template
        const spinner = ora("Copying local template...").start();
        try {
            // resolve path from project root (assuming we are in src/utils and templates is in root/templates)
            // or we can adjust based on structure. 
            // If repoString is "templates/..." and we are in src/utils
            // we need to go up two levels to get to root.
            const templatePath = path.resolve(__dirname, "../../", repoString);

            if (!fs.existsSync(templatePath)) {
                throw new Error(`Template not found at ${templatePath}`);
            }

            fs.copySync(templatePath, folder);
            spinner.succeed("Template copied successfully");
            return true;
        } catch (err) {
            spinner.fail("Copy failed");
            console.log(chalk.red(err.message));
            return false;
        }
    }
}


export default async function scaffold(template, folder, db, features) {
    const repo = repoMap[template];
    if (!repo) {
        console.log(chalk.red("\nTemplate not found: " + template + "\n"));
        return;
    }

    console.log("");
    await type(`→ Setting up project: ${folder}`, chalk.cyanBright);

    // handle folder existence
    if (fs.existsSync(folder)) {
        console.log(chalk.yellow(`\nFolder "${folder}" already exists.`));
        const { action } = await inquirer.prompt([
            {
                type: "list",
                name: "action",
                message: "Choose action:",
                choices: [
                    { name: "Overwrite folder", value: "overwrite" },
                    { name: "Enter new folder name", value: "rename" },
                    { name: "Cancel setup", value: "cancel" }
                ]
            }
        ]);

        if (action === "cancel") {
            console.log(chalk.red("\nSetup cancelled.\n"));
            process.exit(0);
        }

        if (action === "rename") {
            const { newName } = await inquirer.prompt([
                {
                    type: "input",
                    name: "newName",
                    message: "New folder name:",
                    default: `${folder}-1`
                }
            ]);
            folder = newName;
        }

        if (action === "overwrite") fs.removeSync(folder);
    }

    // repo clone with loading spinner
    const cloneSuccess = await cloneTemplate(repo, folder);
    if (!cloneSuccess) return;

    fs.removeSync(path.join(folder, ".git"));
    await type("✔ Template cleaned", chalk.green);

    generateEnv(db, folder);

    // FEATURES - scalable architecture
    await applyFeatures(folder, features);

    await installDependencies(folder);

    // confirm git init
    await ensureGitInstalled();
    const { wantGit } = await inquirer.prompt([
        { type: "confirm", name: "wantGit", message: "Initialize Git?", default: true }
    ]);
    if (wantGit) await initGit(folder);

    console.log(chalk.green("\nSetup complete.\n"));
    console.log(chalk.white("Next steps:"));
    console.log(chalk.green(`   cd ${folder}`));
    console.log(chalk.green(`   npm run dev`));
    console.log(chalk.green(`   code .`));
    console.log("");
}

// features handler
async function applyFeatures(folder, features) {
    if (!features.length) return;

    console.log(chalk.cyan(`\nApplying selected features...`));

    const featureFiles = {
        auth: () => fs.writeFileSync(`${folder}/AUTH.md`, "# Auth enabled template stub\n"),
        swagger: () => fs.writeFileSync(`${folder}/SWAGGER.md`, "# Swagger enabled template stub\n"),
        eslint: () => fs.writeFileSync(`${folder}/.eslintrc.json`, JSON.stringify({ env: { node: true } }, null, 2)),
        docker: () => fs.writeFileSync(`${folder}/Dockerfile`, `FROM node:18\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["npm","start"]`)
    };

    for (let f of features) {
        if (featureFiles[f]) {
            featureFiles[f]();
            console.log(chalk.green(`✔ ${f} enabled`));
        }
    }
}
