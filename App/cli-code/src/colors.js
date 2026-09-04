const C = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    dim: '\x1b[2m',
    italic: '\x1b[3m',
    underline: '\x1b[4m',

    black: '\x1b[30m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    gray: '\x1b[90m',

    bgRed: '\x1b[41m',
    bgGreen: '\x1b[42m',
    bgYellow: '\x1b[43m',
    bgBlue: '\x1b[44m',
    bgMagenta: '\x1b[45m',
    bgCyan: '\x1b[46m',

    brightRed: '\x1b[91m',
    brightGreen: '\x1b[92m',
    brightYellow: '\x1b[93m',
    brightBlue: '\x1b[94m',
    brightMagenta: '\x1b[95m',
    brightCyan: '\x1b[96m',
    brightWhite: '\x1b[97m',
};

const fmt = {
    bold: (s) => `${C.bold}${s}${C.reset}`,
    dim: (s) => `${C.dim}${s}${C.reset}`,
    green: (s) => `${C.green}${s}${C.reset}`,
    red: (s) => `${C.red}${s}${C.reset}`,
    yellow: (s) => `${C.yellow}${s}${C.reset}`,
    cyan: (s) => `${C.cyan}${s}${C.reset}`,
    magenta: (s) => `${C.magenta}${s}${C.reset}`,
    blue: (s) => `${C.blue}${s}${C.reset}`,
    gray: (s) => `${C.gray}${s}${C.reset}`,
    brightGreen: (s) => `${C.brightGreen}${s}${C.reset}`,
    brightRed: (s) => `${C.brightRed}${s}${C.reset}`,
    brightYellow: (s) => `${C.brightYellow}${s}${C.reset}`,
    brightCyan: (s) => `${C.brightCyan}${s}${C.reset}`,
};

module.exports = { C, fmt };
