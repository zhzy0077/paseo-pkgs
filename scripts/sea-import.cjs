const { pathToFileURL } = require("node:url");

module.exports = (entry) => import(pathToFileURL(entry).href);
