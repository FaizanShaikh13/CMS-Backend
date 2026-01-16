const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const {
  ChangeRequests,
  AuditTrail,
  Email,
  AuditTrailRecord,
  ChangeBusinessCase,
} = require("../../models");
const { getFormattedFileData } = require("./sharePointController");
const { include } = require("../ChangeRequest/changerequestController");
const {
  sendPendingApproval,
} = require("../../utils/emails/sendPendingApprovalEmail");
const getHTML = require("../../utils/getHTML");
const sendMail = require("../../utils/SendEmail");
const { getDelgatedUsers } = require("../../utils/getDelgatedUsers");
const {
  BusinessCaseJsonData,
  createBuisnessCaseAuditTrail
} = require("../admin/changebusinesscaseController");
const { Op } = require("sequelize");

exports.postFileUplaodURS = expressAsyncHandler(async (req, res) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const changeRequest = await ChangeRequests.findOne({
    where: {
      request_code: req.params.request_code,
    },
    include,
  });
  var UrsDocs = [];
  if (
    req.body.URS_Docs && !req.body.URS_Docs.length
      ? req.body.URS_Docs.name
      : req.body.URS_Docs && req.body.URS_Docs.length > 0
  ) {
    for (let i = 0; i < req.body.URS_Docs.length; i++) {
      const elm = req.body.URS_Docs[i];
      var fileInfos = await sp.getFileInformation(
        `/${process.env.SP_URL.split("/")[3]}/${
          process.env.SP_URL.split("/")[4]
        }${process.env.SP_DIR_PATH}/${req.params.request_code}/URS/${elm.name}`
      );
      UrsDocs.push({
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

  let documents_uploaded = {};
  documents_uploaded = {
    "URS Documents": UrsDocs.length > 0 && UrsDocs,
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
    next_action: "Review and approve or reject URS documents",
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
    comment: `URS added by ${req.user.ad_logon_name}`,
  });
  console.log("Audit trail created \n\n");

  Email.create({
    to_email: changeRequest.process_expert_user.dataValues.label,
    cc: [changeRequest.change_created_by.dataValues.label, ...ccLabel].join(
      ", "
    ),
    subject: maildata.subject,
    status: "Pending for Approval",
    audit_trail_id: audit_trail.uuid,
  });
  console.log("Email Audit trail created \n\n");
  AuditTrailRecord.create({
    audit_trail_id: audit_trail.uuid,
    documents_uploaded: JSON.stringify(documents_uploaded),
  });

  const BusinessCaseData = await ChangeBusinessCase.findOne({
    where: {
      cr_id: changeRequest.uuid,
      order: 1,
    },
    order: [["created_at", "DESC"]],
  });

  const previousBuisnessCaseData = await ChangeBusinessCase.findOne({
    where: {
      cr_id: changeRequest.uuid,
      uuid: {
        [Op.ne]: BusinessCaseData.uuid,
      },
      order: 1,
    },
    order: [["created_at", "DESC"]],
  });

  if (previousBuisnessCaseData) {
    createBuisnessCaseAuditTrail({
      cr_id: changeRequest.uuid,
      order: 1,
      auditTrailId: audit_trail?.uuid,
    });
  }

  if (BusinessCaseData && !previousBuisnessCaseData) {
    const after = {
      one_time_license_costs: JSON.parse(
        BusinessCaseData.dataValues?.one_time_license_costs
      ),
      annual_business_costs: JSON.parse(
        BusinessCaseData.dataValues?.annual_business_costs
      ),
      annual_business_benefits: JSON.parse(
        BusinessCaseData.dataValues?.annual_business_benefits
      ),
      status_name: changeRequest.change_status.dataValues.label,
      cr_id: changeRequest.uuid,
    };

    const beforeData = JSON.parse(JSON.stringify(BusinessCaseJsonData));

    beforeData.one_time_license_costs.data.it_efforts_rate =
      after?.one_time_license_costs?.data?.it_efforts_rate;
    beforeData.one_time_license_costs.data.business_efforts_rate =
      after?.one_time_license_costs?.data?.business_efforts_rate;
    beforeData.annual_business_costs.data.business_efforts_rate =
      after?.annual_business_costs?.data?.business_efforts_rate;
    beforeData.annual_business_costs.data.business_efforts_rate =
      after?.annual_business_costs?.data?.business_efforts_rate;

    let dataForAuditTrailRecord = {
      audit_trail_id: audit_trail?.uuid,
      field: "Change Business Case",
      before: JSON.stringify(beforeData),
      after: JSON.stringify(after),
    };

    await AuditTrailRecord.create(dataForAuditTrailRecord);
  }

  console.log("Audit Records trail created \n\n");
  res.status(200).end();
});

exports.getFilesOfURS = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const URS_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`
    );

    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`,
        URS_Docs: getFormattedFileData(URS_Docs),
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
