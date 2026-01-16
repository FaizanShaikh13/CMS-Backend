const { ApprovedPending } = require("../approvedpendingHTML");
const sendMail = require("../SendEmail");
const { AuditTrail, Email, AuditTrailRecord } = require("../../models");
const { getDelgatedUsers } = require("../getDelgatedUsers");
exports.sendPendingApproval = async (
  toUser,
  ccUser,
  status,
  config_item,
  request_code,
  url,
  request_uuid,
  user_uuid,
  comment,
  documents_uploaded
) => {
  try {
    const { cc, ccLabel } = await getDelgatedUsers([
      toUser.email,
      ccUser.email,
    ]);
    let maildata = {
      to: toUser.email,
      cc: [ccUser.email, ...cc],
      subject: `${status} | Pending for Approval | ${request_code} | ${config_item}`,
      html: ApprovedPending(toUser.label, request_code, status, url),
    };
    sendMail({ ...maildata });
    const audit_trail = await AuditTrail.create({
      is_created: false,
      change_id: request_uuid,
      updated_by_id: user_uuid,
      comment,
    });
    Email.create({
      to_email: toUser.label,
      cc: [ccUser.label, ...ccLabel].join(","),
      subject: maildata.subject,
      status: "Pending for approval",
      audit_trail_id: audit_trail.uuid,
    });
    AuditTrailRecord.create({
      audit_trail_id: audit_trail.uuid,
      documents_uploaded,
    });
  } catch (error) {
    console.log(error);
  }
};
