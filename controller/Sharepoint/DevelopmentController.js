const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const { uploadFiles, getFormattedFileData } = require("./sharePointController");
const {
  AuditTrail,
  AuditTrailRecord,
  ChangeRequests,
} = require("../../models");

exports.postFileUpdateDevelopmet = expressAsyncHandler(async (req, res) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  var DevDocs = [];
  if (req.body.Technical_Docs && !req.body.Technical_Docs.length
        ? req.body.Technical_Docs.name
        : req.body.Technical_Docs &&
          req.body.Technical_Docs.length > 0) {
    for (let i = 0; i < req.body.Technical_Docs.length; i++) {
        const elm = req.body.Technical_Docs[i];
        var fileInfos = await sp.getFileInformation(
            `/${process.env.SP_URL.split('/')[3]}/${process.env.SP_URL.split('/')[4]}${process.env.SP_DIR_PATH}/${req.params.request_code}/Development/${elm.name}`
        );
        DevDocs.push(
            {
                fileName: elm.name, 
                modefiedBy: fileInfos ? fileInfos?.Email ?? fileInfos?.UserPrincipalName : 'File name expression is not valid',
                sourcecontrolversion: fileInfos ? fileInfos?.sourcecontrolversion : 'File name expression is not valid'
            }
        )
    }
  }
  const documents_uploaded = {
    "Technical Documents":
      DevDocs.length > 0 && DevDocs,
  };
  const changeRequest = await ChangeRequests.findOne({
    where: {
      request_code: req.params.request_code,
    },
  });
  const audit_trail = await AuditTrail.create({
    is_created: false,
    change_id: changeRequest.uuid,
    updated_by_id: req.user.uuid,
    comment: "Development Documents Added",
  });
  AuditTrailRecord.create({
    audit_trail_id: audit_trail.uuid,
    documents_uploaded: JSON.stringify(documents_uploaded),
  });
});

/////
exports.getFilesOfDevelopment = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const Technical_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Development`
    );

    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}/Development`,
        Technical_Docs: getFormattedFileData(Technical_Docs),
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
