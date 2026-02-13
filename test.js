import inquirer from 'inquirer';

inquirer.prompt([
  {
    type: 'rawlist',
    name: 'colorCode',
    message: 'What is your favorite color?',
    choices: [
        {
            name:"Red",
            value:"#F00"
        },
        {
            name:"Green",
            value:"#0F0"
        },
        {
            name:"Blue",
            value:"#00F"
        },
        {
            name:"White",
            value:"#FFF"
        },
        {
            name:"Black",
            value:"#000"
        },
    ],
    default: '#2A3C2E' // Can be index 1 as well
  }
]).then(answers => {
  console.log(answers.colorCode);
});