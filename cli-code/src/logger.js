const { fmt } = require('./colors');

const log = {
    info: (msg) => console.log(`  ${fmt.blue('\u2139')}  ${msg}`),
    ok: (msg) => console.log(`  ${fmt.green('\u2713')}  ${fmt.dim(msg)}`),
    warn: (msg) => console.log(`  ${fmt.yellow('\u26A0')}  ${msg}`),
    err: (msg) => console.log(`  ${fmt.red('\u2717')}  ${msg}`),
};

module.exports = log;
