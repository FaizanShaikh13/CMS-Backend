const Sharepoint = require("@wmfs/sharepoint");
const sp = new Sharepoint(process.env.SP_URL);

module.exports = sp;
