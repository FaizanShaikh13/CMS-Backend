const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const {
  ChangeRequests,
  AuditTrail,
  Email,
  AuditTrailRecord,
} = require("../../models");
const { include } = require("../ChangeRequest/changerequestController");
const { getFormattedFileData } = require("./sharePointController");

const sendMail = require("../../utils/SendEmail");
const getHTML = require("../../utils/getHTML");
const { getDelgatedUsers } = require("../../utils/getDelgatedUsers");

exports.uploadFilesToGxP = expressAsyncHandler(
  async (request_code, url, user, fileName, mailTrigger = true) => {
    try {
      await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
      console.log("SharePoint Connected...".magenta.inverse.bold.underline);
      await sp.getWebEndpoint();
      const changeRequest = await ChangeRequests.findOne({
        where: {
          request_code: request_code,
        },
        include,
      });
      var fileInfos = await sp.getFileInformation(
        `/${process.env.SP_URL.split("/")[3]}/${
          process.env.SP_URL.split("/")[4]
        }${process.env.SP_DIR_PATH}/${request_code}/GxP/${fileName}`
      );
      var GxPDoc = [
        {
          fileName: fileName,
          modefiedBy: fileInfos
            ? fileInfos?.Email ?? fileInfos?.UserPrincipalName
            : "File name expression is not valid",
          sourcecontrolversion: fileInfos
            ? fileInfos?.sourcecontrolversion
            : "File name expression is not valid",
        },
      ];
      const documents_uploaded = {
        "GxP Assessment Documents": GxPDoc.length > 0 && GxPDoc,
      };
      console.log(documents_uploaded);
      const audit_trail = await AuditTrail.create({
        is_created: false,
        change_id: changeRequest.uuid,
        updated_by_id: user.ad_logon_name,
        comment: `GxP assessment added by ${user.ad_logon_name}`,
      });
      if (mailTrigger) {
        let emailData = {
          request_code: changeRequest.request_code,
          business_process:
            changeRequest.change_business_process.dataValues.label,
          technical_process:
            changeRequest.change_technical_process.dataValues.label,
          config_item:
            changeRequest?.change_configuration_item?.dataValues?.label || "-",
          scope: changeRequest.change_location.dataValues.label,
          short_desc: changeRequest.short_description,
          action: `${changeRequest.change_status.dataValues.label} has been submitted by ${user.ad_logon_name}`,
          next_action: "Review and approve or reject GxP assessment",
          status: changeRequest.change_status.dataValues.label,
        };

        const { cc, ccLabel } = await getDelgatedUsers([
          changeRequest.process_expert_user.dataValues.email,
          changeRequest.change_created_by.dataValues.email,
        ]);

        let maildata = {
          to: changeRequest.process_expert_user.dataValues.email,
          cc: [changeRequest.change_created_by.dataValues.email, ...cc],
          subject: `${changeRequest.change_status.dataValues.label} | Pending for Approval | ${request_code} | ${emailData.config_item}`,
          html: getHTML(emailData, url),
        };
        sendMail({ ...maildata });        
        Email.create({
          to_email: changeRequest.process_expert_user.dataValues.label,
          cc: [changeRequest.change_created_by.dataValues.label, ...ccLabel].join(
            ","
          ),
          subject: maildata.subject,
          status: "Pending for Approval",
          audit_trail_id: audit_trail.uuid,
        });
      }
      AuditTrailRecord.create({
        audit_trail_id: audit_trail.uuid,
        documents_uploaded: JSON.stringify(documents_uploaded),
      });
    } catch (error) {
      console.log(error);
    }
  }
);

exports.getFilesOfGxP = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const gxp_doc = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/GxP`
    );
    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}/GxP`,
        gxp_doc: getFormattedFileData(gxp_doc),
      },
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
});
