import fs from "fs-extra";
import { execa } from "execa";
import ora from "ora";

export default async function updateProject(folder) {
    const spinner = ora("Updating project...").start();

    try {
        if (fs.existsSync(`${folder}/.git`)) await execa("git", ["pull"], { cwd: folder });
        await execa("npm", ["install"], { cwd: folder });
        spinner.succeed("✔ Project updated");
    } catch (e) {
        spinner.fail("Update failed");
    }
}
