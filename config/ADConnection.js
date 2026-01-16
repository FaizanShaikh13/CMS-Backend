const activedirectory = require("activedirectory");
const colors = require("colors");
const config = {
  url: process.env.AD_URL,
  baseDN: process.env.AD_BASEDN,
  username: process.env.AD_USER,
  password: process.env.AD_PASS,
};
const ad = new activedirectory(config);
console.log("Connected to Active Directory...".yellow.inverse.underline);
module.exports = ad;

// ad.findUser("mail=foysal.ahmed@apsissolutions.com", function(err, user) {
//   if (err) {
//     console.log('ERROR: ' +JSON.stringify(err));
//     return;
//   }

//   if (! user) console.log('User: ' + sAMAccountName + ' not found.');
//   else console.log(JSON.stringify(user));
// });
