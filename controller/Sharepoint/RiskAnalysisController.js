const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const { getFormattedFileData } = require("./sharePointController");
const {
  ChangeRequests,
  AuditTrail,
  Email,
  AuditTrailRecord,
} = require("../../models");
const { include } = require("../ChangeRequest/changerequestController");
const {
  sendPendingApproval,
} = require("../../utils/emails/sendPendingApprovalEmail");
const getHTML = require("../../utils/getHTML");
const sendMail = require("../../utils/SendEmail");
const { getDelgatedUsers } = require("../../utils/getDelgatedUsers");

exports.postFileUplaodRA = expressAsyncHandler(async (req, res) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const changeRequest = await ChangeRequests.findOne({
    where: {
      request_code: req.params.request_code,
    },
    include,
  });
  var RiskDocs = [];
  if (
    req.body.Risk_Analysis_docs && !req.body.Risk_Analysis_docs.length
      ? req.body.Risk_Analysis_docs.name
      : req.body.Risk_Analysis_docs && req.body.Risk_Analysis_docs.length > 0
  ) {
    for (let i = 0; i < req.body.Risk_Analysis_docs.length; i++) {
      const elm = req.body.Risk_Analysis_docs[i];
      var fileInfos = await sp.getFileInformation(
        `/${process.env.SP_URL.split("/")[3]}/${
          process.env.SP_URL.split("/")[4]
        }${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis/${
          elm.name
        }`
      );
      RiskDocs.push({
        fileName: elm.name,
        modefiedBy: fileInfos
          ? fileInfos?.Email ?? fileInfos?.UserPrincipalName
          : "File name expression is not valid",
        sourcecontrolversion: fileInfos
          ? fileInfos?.sourcecontrolversion
          : "File name expression is not valid",
      });
    }
  }
  const documents_uploaded = {
    "Risk Analysis Documents": RiskDocs.length > 0 && RiskDocs,
  };

  let emailData = {
    request_code: changeRequest.request_code,
    business_process: changeRequest.change_business_process.dataValues.label,
    technical_process: changeRequest.change_technical_process.dataValues.label,
    config_item:
      changeRequest?.change_configuration_item?.dataValues?.label || "-",
    scope: changeRequest.change_location.dataValues.label,
    short_desc: changeRequest.short_description,
    action: `${changeRequest.change_status.dataValues.label} has been submitted by ${req.user.ad_logon_name}`,
    next_action: "Review and approve or reject Risk Assessment",
    status: changeRequest.change_status.dataValues.label,
  };
  const { cc, ccLabel } = await getDelgatedUsers([
    changeRequest.process_expert_user.dataValues.email,
    changeRequest.change_created_by.dataValues.email,
  ]);

  let maildata = {
    to: changeRequest.process_expert_user.dataValues.email,
    cc: [changeRequest.change_created_by.dataValues.email, ...cc],
    subject: `${changeRequest.change_status.dataValues.label} | Pending for Approval | ${changeRequest.request_code} | ${emailData.config_item}`,
    html: getHTML(
      emailData,
      `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changeRequest.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${changeRequest.request_code}`
    ),
  };
  sendMail({ ...maildata });
  const audit_trail = await AuditTrail.create({
    is_created: false,
    change_id: changeRequest.uuid,
    updated_by_id: req.user.ad_logon_name,
    comment: `Risk Analysis added by ${req.user.ad_logon_name}`,
  });
  Email.create({
    to_email: changeRequest.process_expert_user.dataValues.label,
    cc: [changeRequest.change_created_by.dataValues.label, ...ccLabel].join(
      ", "
    ),
    subject: maildata.subject,
    status: "Pending for Approval",
    audit_trail_id: audit_trail.uuid,
  });
  AuditTrailRecord.create({
    audit_trail_id: audit_trail.uuid,
    documents_uploaded: JSON.stringify(documents_uploaded),
  });
});

///////////////////

exports.getFilesOfRiskAnalysis = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const Risk_Analysis_docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis`
    );

    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis`,
        Risk_Analysis_docs: getFormattedFileData(Risk_Analysis_docs),
      },
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: error.message,
      msg: "Error while getting files from SharePoint",
    });
  }
});
