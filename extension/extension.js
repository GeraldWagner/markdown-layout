const { extendMarkdownIt } = require('./lib/columns');

function activate() {
  return { extendMarkdownIt };
}

module.exports = { activate };
