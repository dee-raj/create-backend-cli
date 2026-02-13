import { execa } from "execa";
import chalk from "chalk";
import cliProgress from "cli-progress";
import ora from "ora";
import inquirer from "inquirer";

/* Detect available package manager */
async function detectPkgManager() {
    const managers = ["pnpm", "yarn", "bun", "npm"];
    for (const m of managers) {
        try { await execa(m, ["-v"]); return m; }
        catch { }
    }
    return "npm";
}

export async function installDependencies(folder) {
    console.log(chalk.cyan("\nInstalling dependencies...\n"));

    const pkgManager = await detectPkgManager();
    const spinner = ora(`Using ${pkgManager}...`).start();

    await new Promise(res => setTimeout(res, 800));
    spinner.succeed(chalk.green(`Detected package manager: ${pkgManager}`));

    const bar = new cliProgress.SingleBar({
        format: chalk.magenta("Progress") + " |" + chalk.cyan("{bar}") + "| {percentage}%"
    }, cliProgress.Presets.shades_classic);

    bar.start(100, 0);

    let percent = 0;
    const interval = setInterval(() => {
        percent = Math.min(percent + 2, 95);
        bar.update(percent);
    }, 250);

    const startTime = Date.now();

    try {
        const runner = execa(pkgManager, ["install"], { cwd: folder });

        runner.stdout?.on("data", d => process.stdout.write(chalk.gray(d.toString())));
        runner.stderr?.on("data", d => process.stdout.write(chalk.red(d.toString())));

        await runner;

        clearInterval(interval);
        bar.update(100);
        bar.stop();

        const time = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(chalk.green(`\n✔ Dependencies installed successfully in ${time}s\n`));
        return true;

    } catch (err) {
        clearInterval(interval);
        bar.stop();
        console.log(chalk.red("\n✖ Dependency installation failed"));
        console.log(chalk.red("Error:"), err.message);

        const { retry } = await inquirer.prompt([
            {
                type: "confirm",
                name: "retry",
                message: "Retry installation?",
                default: true
            }
        ]);

        if (retry) return await installDependencies(folder);
        else return false;
    }
}
