import inquirer from "inquirer";
import chalk from "chalk";
import scaffold from "./utils/scaffold.js";
import { ensureGitInstalled } from "./utils/git.js";

const headline = text => console.log(chalk.bold.bgBlue.white(`\n ${text} \n`));

const section = text => console.log(chalk.bold.cyan(`\n› ${text}`));

const success = text => console.log(chalk.green(`✔ ${text}`));

const warn = text => console.log(chalk.yellow(`⚠ ${text}`));

const error = text => console.log(chalk.bold.redBright(`\n✖   ${text}\n`));

export function listTemplates() {
    headline("Available Templates");

    const list = [
        ["Express + TypeScript (Mongo)", "express-ts-mongo"],
        ["NestJS + TypeScript (Mongo)", "nest-ts-mongo"],
        ["Express + JavaScript (Mongo)", "express-js-mongo"],
        ["Express + TS + Prisma (MySQL)", "express-ts-prisma-mysql"],
        ["Express + TS + Prisma (Postgres)", "express-ts-prisma-postgres"],
        ["Nest + TS + Prisma (MySQL)", "nest-ts-prisma-mysql"],
        ["Nest + TS + Prisma (Postgres)", "nest-ts-prisma-postgres"],
    ];

    list.forEach(([label, key]) =>
        console.log(`${chalk.white("•")} ${chalk.green(label)}  ${chalk.gray(`→ ${key}`)}`)
    );

    console.log(chalk.dim("\nUsage: create-backend --list\n"));
}


const delay = (ms) => new Promise(res => setTimeout(res, ms));

async function typeLine(text, speed = 40) {
    for (let char of text) {
        process.stdout.write(char);
        await delay(speed);
    }
    process.stdout.write("\n");
}

const banner = async () => {
    console.log(
        chalk.blueBright("\n╔══════════════════════════════════════╗") +
        chalk.blueBright("\n║") + chalk.white.bold("   BACKEND PROJECT GENERATOR CLI      ") + chalk.blueBright("║") +
        chalk.blueBright("\n╚══════════════════════════════════════╝\n")
    );
    const lines = [
        chalk.green("\n[~] Initializing Backend Generator..."),
        chalk.green("[|] Loading Modules..."),
        chalk.green("[/] Ready")
    ];


    for (const line of lines) {
        await typeLine(line, 10);
        await delay(300);
    }
    console.log();
};


export async function runCLI() {
    try {
        await banner();
        await ensureGitInstalled();
        section("Select technologies\n");

        const answers = await inquirer.prompt([
            {
                type: "rawlist",
                name: "framework",
                message: chalk.bold.white("Choose Framework"),
                choices: [
                    { name: chalk.cyan("Express"), value: "express" },
                    { name: chalk.magenta("NestJS"), value: "nest" }
                ],
                theme: {
                    style: {
                        highlight: (text) => chalk.underline(text)
                    }
                }
            },
            {
                type: "rawlist",
                name: "language",
                message: chalk.bold.white("Language"),
                choices: [
                    { name: chalk.blueBright("TypeScript"), value: "ts" },
                    { name: chalk.yellowBright("JavaScript"), value: "js" }
                ],
                theme: {
                    style: {
                        highlight: (text) => chalk.underline(text)
                    }
                }
            },
            {
                type: "rawlist",
                name: "database",
                message: chalk.bold.white("Database"),
                choices: [
                    { name: chalk.green("MongoDB"), value: "mongo" },
                    { name: chalk.blue("MySQL"), value: "mysql" },
                    { name: chalk.blueBright("PostgreSQL"), value: "postgres" }
                ],
                theme: {
                    style: {
                        highlight: (text) => chalk.underline(text)
                    }
                }
            },
            {
                type: "checkbox",
                name: "features",
                message: chalk.bold.white("Add Features"),
                choices: [
                    { name: chalk.green("Auth (JWT)"), value: "auth" },
                    { name: chalk.cyan("Swagger Docs"), value: "swagger" },
                    { name: chalk.yellow("Docker Support"), value: "docker" },
                    { name: chalk.magenta("ESLint Rules"), value: "eslint" }
                ],
                theme: {
                    style: {
                        highlight: (text) => chalk.underline(text)
                    }
                }
            },
            {
                type: "input",
                name: "folder",
                message: chalk.bold.white("Project Name"),
                default: "backend-service"
            }
        ]);

        const { framework, language, database, features, folder } = answers;

        let key = `${framework}-${language}-${database}`;
        if (database !== "mongo") key = `${framework}-${language}-prisma-${database}`;

        section("Template Selected");
        console.log(chalk.green(`→ ${key}`));

        section("Generating Project...");
        await scaffold(key, folder, database, features);

        success("Project created successfully.");
        console.log(
            chalk.white("\nNext steps") +
            chalk.gray(" (copy & run):") +
            "\n" +
            chalk.green(`   cd ${folder}\n   npm run dev  `) +
            chalk.gray("// or npm start") +
            "\n   code .\n"
        );
    } catch (err) {
        error(`Something went wrong: ${err.message}`);
        process.exit(1);
    }
}
