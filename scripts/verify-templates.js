import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesDir = path.join(__dirname, '../templates');
const requiredFiles = ['package.json', 'README.md', 'src/prisma/schema.prisma'];

const templates = [
    'express-ts-prisma-mysql',
    'express-ts-prisma-postgres',
    'nest-ts-prisma-mysql',
    'nest-ts-prisma-postgres'
];

console.log(chalk.blue('Verifying templates...\n'));

let hasErrors = false;

templates.forEach(template => {
    const templatePath = path.join(templatesDir, template);

    if (!fs.existsSync(templatePath)) {
        console.log(chalk.red(`✖ Template missing: ${template}`));
        hasErrors = true;
        return;
    }

    console.log(chalk.cyan(`Checking ${template}...`));

    requiredFiles.forEach(file => {
        const filePath = path.join(templatePath, file);
        if (!fs.existsSync(filePath)) {
            console.log(chalk.red(`  ✖ Missing file: ${file}`));
            hasErrors = true;
        } else {
            console.log(chalk.green(`  ✔ ${file} exists`));
        }
    });
    console.log('');
});

if (hasErrors) {
    console.log(chalk.red('Verification failed with errors.'));
    process.exit(1);
} else {
    console.log(chalk.green('All templates verified successfully!'));
}
