const { fmt } = require('./colors');

const log = {
    info: (msg) => console.error(`  ${fmt.blue('\u2139')}  ${msg}`),
    ok: (msg) => console.error(`  ${fmt.green('\u2713')}  ${fmt.dim(msg)}`),
    warn: (msg) => console.error(`  ${fmt.yellow('\u26A0')}  ${msg}`),
    err: (msg) => console.error(`  ${fmt.red('\u2717')}  ${msg}`),
};

module.exports = log;