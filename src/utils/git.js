import { execa } from "execa";
import chalk from "chalk";
import fs from "fs-extra";
import path from "path";

// small typing output utility
async function typeLog(text, color = chalk.white, speed = 10) {
    for (let char of text) {
        process.stdout.write(color(char));
        await new Promise(res => setTimeout(res, speed));
    }
    process.stdout.write("\n");
}

export async function ensureGitInstalled() {
    try {
        const gv = await execa("git", ["--version"]);
        console.log(chalk.green("✔   Found git is already installed and its version: ", gv.stdout));
    } catch (err) {
        console.log(chalk.red("\n✘ Git is not installed on this system."));
        console.log(chalk.yellow("Install Git: https://git-scm.com/downloads\n"));
        process.exit(1);
    }
}

export async function initGit(folder) {
    try {
        // check if .git already exists
        if (fs.existsSync(path.join(folder, ".git"))) {
            console.log(chalk.yellow("⚠ Git repository already initialized. Skipping init.\n"));
            return;
        }

        // initialize repository
        await typeLog("→ Initializing Git repository...", chalk.cyanBright);

        await execa("git", ["init"], { cwd: folder });
        await execa("git", ["add", "."], { cwd: folder });
        await execa("git", ["commit", "-m", "Initial commit"], { cwd: folder });

        // generate .gitignore if not exist
        const gitignorePath = path.join(folder, ".gitignore");
        if (!fs.existsSync(gitignorePath)) {
            fs.writeFileSync(gitignorePath, `
node_modules
.env
dist
build
coverage
*.log
`);
            await typeLog("✔ .gitignore created", chalk.green);
        }

        await typeLog("✔ Git initialized successfully and first commit created.", chalk.green);

    } catch (err) {
        console.log(chalk.red("\n✘ Git initialization failed."));
        console.log(chalk.gray(err.message), "\n");
    }
}
