const Sharepoint = require("@wmfs/sharepoint");
const sp = new Sharepoint(process.env.SP_URL_FOR_CRON_JOB);

module.exports = sp;
