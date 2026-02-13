import fs from "fs-extra";
import chalk from "chalk";
import readline from "readline";

async function ask(question) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise(resolve => rl.question(question, ans => {
        rl.close();
        resolve(ans.trim().toLowerCase());
    }));
}

export async function generateEnv(db, folder, projectName = "myapp") {
    // DB template map
    const envTemplates = {
        mongo: `MONGODB_URI="mongodb://localhost:27017/${projectName}"\nPORT=5000`,
        mysql: `DATABASE_URL="mysql://root:password@localhost:3306/${projectName}"\nPORT=5000`,
        postgres: `DATABASE_URL="postgresql://user:password@localhost:5432/${projectName}?schema=public"\nPORT=5000`,
    };

    if (!envTemplates[db]) {
        console.log(chalk.red(`✘ Unknown database type: ${db}`));
        console.log(chalk.yellow("Supported: mongo | mysql | postgres"));
        return;
    }

    fs.ensureDirSync(folder); // auto-create target folder if missing
    const envPath = `${folder}/.env`;

    // If .env already exists, confirm overwrite
    if (fs.existsSync(envPath)) {
        const confirm = await ask(chalk.yellow(".env already exists. Overwrite? (y/n): "));
        if (confirm !== "y") return console.log(chalk.red("✘ Cancelled"));
    }

    fs.writeFileSync(envPath, envTemplates[db]);

    // styled success output with typing animation
    const message = "✔ .env file generated successfully";
    for (let char of message) {
        process.stdout.write(chalk.green(char));
        await new Promise(res => setTimeout(res, 12));
    }
    console.log("\n");
};
