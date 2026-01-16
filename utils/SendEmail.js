const nodemailer = require("nodemailer");
let transporter;
if (process.env.APP_ENVIRONMENT == "production") {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    // service: process.env.EMAIL_SERVICE,
    // auth: {
    //   user: process.env.EMAIL_USER, // generated ethereal user
    //   pass: process.env.EMAIL_PASSWORD, // generated ethereal password
    // },

    tls: {
      rejectUnauthorized: false,
    },
    pool: true,
  });
} else {
  transporter = nodemailer.createTransport({
    host: process.env.AP_EMAIL_HOST,
    port: process.env.AP_EMAIL_PORT,
    secure: false,
    // service: process.env.AP_EMAIL_SERVICE,
    // auth: {
    //   user: process.env.AP_MAIL_NO_REPLY_USER, // generated ethereal user
    //   pass: process.env.AP_MAIL_NO_REPLY_USER_PASSWORD, // generated ethereal password
    // },
    tls: {
      rejectUnauthorized: false,
    },
    pool: true,
  });
}
const sendMail = async (options, isbulk, data) => {
  console.log(options?.subject);
  const message = {
    from: `<${
      process.env.APP_ENVIRONMENT == "production"
        ? process.env.EMAIL_USER
        : process.env.AP_MAIL_NO_REPLY_USER
    }>`,
    to: options?.to,
    cc: options?.cc,
    bcc:
      process.env.APP_ENVIRONMENT !== "production" &&
      "faizer.shaikh@apsissolutions.com,foysal.ahmed@apsissolutions.com,nusrat.zaman@apsissolutions.com,aatif.sayyed@apsissolutions.com,cemal.gozutok@medela.com",
    subject: options?.subject,
    text: options?.message,
    html: options?.html,
  };
  console.log(message);
  // send mail with defined transport object
  const info = await transporter.sendMail(
    isbulk ? data : message,
    function (error, info) {
      if (error) {
        console.log("mail error happend for " + options?.to);
        console.log(error);
      } else {
        console.log("mail sent to - " + options?.to);
      }
    }
  );
};

module.exports = sendMail;
