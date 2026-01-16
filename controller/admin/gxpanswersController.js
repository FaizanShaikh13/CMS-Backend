const expressAsyncHandler = require("express-async-handler");
const {
  uploadFilesToGxP,
} = require("../../controller/Sharepoint/GXPController");
const GenericMethods = require("../../middlewares/GenericMethods");
const { include } = require("../ChangeRequest/changerequestController");
const {
  GxpAnswers,
  GxpQuestions,
  ChangeRequests,
  AuditTrail,
  AuditTrailRecord,
} = require("../../models");
const html_to_pdf = require("html-pdf-node");
const getGxPAssessmentHTML = require("../../utils/getGxPAssessmentHTML");
const sp = require("../../config/SPConnnection");
const { writeFile } = require("fs");
//////get all GxpAnswers///

exports.getAllGxpAnswersOfChange = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const changerequest = await ChangeRequests.findOne({
    where: {
      request_code: uuid,
    },
  });
  if (!changerequest) {
    return res.status(404).json({
      success: false,
      msg: `There is no change request of uuid:${uuid}`,
    });
  }
  return await GenericMethods.GetAllData(
    GxpAnswers,
    {
      where: {
        t_change_request_id: changerequest.uuid,
      },
    },
    res
  );
});

////Create GxpAnswers

exports.createGxpAnswers = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  const changerequest = await ChangeRequests.findOne({
    where: {
      request_code: req.body.data[0].t_change_request_id,
    },
    include,
  });
  if (!changerequest) {
    return res.status(404).json({
      success: false,
      msg: `There is no change request of uuid:${uuid}`,
    });
  }
  const audit_trail = await AuditTrail.create({
    is_created: false,
    change_id: changerequest.uuid,
    updated_by_id: req.user.ad_logon_name,
    comment: `GxP Assessment added by ${req.user.ad_logon_name}`,
  });
  let csvData = [];
  let auditTrailRecords = [];
  let answerdata = [];
  req.body.data.forEach(async (item, index) => {
    answerdata = [
      ...answerdata,
      {
        created_by: req.user.uuid,
        t_gxp_question_id: item.t_gxp_question_id,
        t_change_request_id: changerequest.uuid,
        answer: item.answer,
      },
    ];
  });
  await GxpAnswers.bulkCreate(answerdata);
  res.status(201).json({
    success: true,
    msg: "GxP Questions updated successfully",
  });
  if (answerdata.length > 0) {
    changerequest.next_action_user =
      changerequest.process_expert_user.dataValues.value;
    await changerequest.save();
  }
  await asyncForEach(req.body.data, async (item) => {
    const gxpquestions = await GxpQuestions.findOne({
      where: { uuid: item.t_gxp_question_id },
    });
    csvData = [...csvData, [gxpquestions.question, item.answer ? "Yes" : "No"]];
    auditTrailRecords = [
      ...auditTrailRecords,
      {
        field: gxpquestions.question,
        before: "-",
        after: item.answer ? "Yes" : "No",
        audit_trail_id: audit_trail.uuid,
      },
    ];
  });
  let comment = req.body.data[0].comment;
  await AuditTrailRecord.bulkCreate(auditTrailRecords);
  try {
    const fileName = `${
      changerequest.request_code
    }_GxP_Assessment_${new Date().getTime()}.pdf`.replace(
      /[`~!@#$%^&*|+\=?;:'",<>\{\}\[\]\\\/]/gi,
      ""
    );
    await gxpPDF(
      req.user.ad_logon_name,
      changerequest.request_code,
      csvData,
      fileName,
      comment,
      req.body.risk_assessment
    );
    return uploadFilesToGxP(
      changerequest.request_code,
      `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changerequest.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${changerequest.request_code}`,
      req.user,
      fileName
    );
    // returns a promise
  } catch (error) {
    console.log(error);
  }
});

////Update GxpAnswer

exports.updateGxpAnswers = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  const changerequest = await ChangeRequests.findOne({
    where: {
      request_code: req.body.data[0].t_change_request_id,
    },
    include,
  });
  if (!changerequest) {
    return res.status(404).json({
      success: false,
      msg: `There is no change request of uuid:${uuid}`,
    });
  }
  const audit_trail = await AuditTrail.create({
    is_created: false,
    change_id: changerequest.uuid,
    updated_by_id: req.user.ad_logon_name,
    comment: `GxP Assessment updated by ${req.user.ad_logon_name}`,
  });
  let csvData = [];
  let auditTrailRecords = [];
  let answerdata = [];

  await asyncForEach(req.body.data, async (item) => {
    answerdata = [
      ...answerdata,
      {
        updated_by: req.user.uuid,
        t_gxp_question_id: item.t_gxp_question_id,
        t_change_request_id: changerequest.uuid,
        answer: item.answer,
      },
    ];
    const gxpquestions = await GxpQuestions.findOne({
      where: { uuid: item.t_gxp_question_id },
    });
    let gxpanswers = await GxpAnswers.findOne({
      where: {
        t_change_request_id: changerequest.uuid,
        t_gxp_question_id: item.t_gxp_question_id,
      },
    });
    if (!gxpanswers) {
      gxpanswers = {
        answer: item.answer,
      };
    }
    csvData = [...csvData, [gxpquestions.question, item.answer ? "Yes" : "No"]];
    auditTrailRecords = [
      ...auditTrailRecords,
      {
        field: gxpquestions.question,
        before: gxpanswers.uuid ? (gxpanswers.answer ? "Yes" : "No") : "-",
        after: item.answer ? "Yes" : "No",
        audit_trail_id: audit_trail.uuid,
      },
    ];
  });
  await GxpAnswers.destroy({
    where: { t_change_request_id: changerequest.uuid },
  });
  await GxpAnswers.bulkCreate(answerdata);
  await AuditTrailRecord.bulkCreate(auditTrailRecords);
  res.status(201).json({
    success: true,
    msg: "GxP Assesment updated successfully",
  });
  if (answerdata.length > 0) {
    changerequest.next_action_user =
      changerequest.process_expert_user.dataValues.value;
    await changerequest.save();
  }
  let comment = req.body.data[0].comment;
  try {
    const fileName = `${
      changerequest.request_code
    }_GxP_Assessment_${new Date().getTime()}.pdf`.replace(
      /[`~!@#$%^&*|+\=?;:'",<>\{\}\[\]\\\/]/gi,
      ""
    );
    await gxpPDF(
      req.user.ad_logon_name,
      changerequest.request_code,
      csvData,
      fileName,
      comment,
      req.body.risk_assessment
    );
    return uploadFilesToGxP(
      changerequest.request_code,
      `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changerequest.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${changerequest.request_code}`,
      req.user,
      fileName
    );
  } catch (error) {
    console.log(error);
  }
});

////Delete GxpAnswer

exports.deleteGxpAnswers = expressAsyncHandler(async () => {
  await GxpAnswers.destroy({
    where: {
      t_change_request_id: "a636c41f-01fd-45b3-9ca7-af4ef88dd8c9",
    },
  });
  console.log("done");
  // res.send("done");
});
async function asyncForEach(array, callback) {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index, array);
  }
}

//////Upload GxP file only
exports.uploadGxpFile = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  const changerequest = await ChangeRequests.findOne({
    where: {
      request_code: req.body.request_code,
    },
    include,
  });
  if (!changerequest) {
    return res.status(404).json({
      success: false,
      msg: `There is no change request of uuid:${uuid}`,
    });
  }
  const gxpanswers = await GxpAnswers.findAll({
    where: { 
      t_change_request_id: changerequest.uuid,
      active: true
     },
     include:[{
      model: GxpQuestions
     }],
     order: [['created_by', 'DESC']]
  });

  console.log(gxpanswers);
  let csvData = [];
  await asyncForEach(gxpanswers, async (item) => {
    csvData = [...csvData, [item.dataValues?.GxpQuestion?.question, item.dataValues?.answer ? "Yes" : "No"]];
  });
  res.status(201).json({
    success: true,
    msg: "GxP Assesment updated successfully",
  });
  let comment = req.body.comment;
  try {
    const fileName = `${
      changerequest.request_code
    }_GxP_Assessment_${new Date().getTime()}.pdf`.replace(
      /[`~!@#$%^&*|+\=?;:'",<>\{\}\[\]\\\/]/gi,
      ""
    );
    await gxpPDF(
      req.user.ad_logon_name,
      changerequest.request_code,
      csvData,
      fileName,
      comment,
      req.body.risk_assessment
    );
    return uploadFilesToGxP(
      changerequest.request_code,
      `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changerequest.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${changerequest.request_code}`,
      req.user,
      fileName,
      mailTrigger = false
    );
  } catch (error) {
    console.log(error);
  }
});

const gxpPDF = async (
  created_by,
  crNo,
  data,
  fileName,
  comment,
  risk_assessment
) => {
  const { body, footer } = getGxPAssessmentHTML({
    created_by,
    crNo,
    data,
    comment,
    risk_assessment,
  });
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  let options = {
    displayHeaderFooter: true,
    format: "A4",
    printBackground: true,

    footerTemplate: footer,
    margin: {
      top: "0px",
      bottom: "100px",
      right: "0px",
      left: "0px",
    },
  };

  let file = { content: body, name: fileName };

  await html_to_pdf.generatePdf(file, options).then(async (pdfBuffer) => {
    await sp.createFile({
      path: `${process.env.SP_DIR_PATH}/${crNo}/GxP`,
      fileName: fileName,
      data: pdfBuffer,
    });

    console.log("Done....", pdfBuffer);
  });
};
