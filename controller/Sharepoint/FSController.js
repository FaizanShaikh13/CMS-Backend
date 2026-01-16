const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const { uploadFiles, getFormattedFileData } = require("./sharePointController");
const {
  AuditTrail,
  AuditTrailRecord,
  ChangeRequests,
} = require("../../models");

exports.postFilesUpdateFunctionalSpecification = expressAsyncHandler(
  async (req, res) => {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    var fSDocs = [];
    if (
      req.body.Functional_Specification_Docs &&
      !req.body.Functional_Specification_Docs.length
        ? req.body.Functional_Specification_Docs.name
        : req.body.Functional_Specification_Docs &&
          req.body.Functional_Specification_Docs.length > 0
    ) {
      for (let i = 0; i < req.body.Functional_Specification_Docs.length; i++) {
        const elm = req.body.Functional_Specification_Docs[i];
        var fileInfos = await sp.getFileInformation(
          `/${process.env.SP_URL.split("/")[3]}/${
            process.env.SP_URL.split("/")[4]
          }${process.env.SP_DIR_PATH}/${
            req.params.request_code
          }/Functional_Specification/${elm.name}`
        );
        fSDocs.push({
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
      "Functional Specification Documents": fSDocs.length > 0 && fSDocs,
    };
    if (fSDocs.length > 0) {
      const changeRequest = await ChangeRequests.findOne({
        where: {
          request_code: req.params.request_code,
        },
      });
      const audit_trail = await AuditTrail.create({
        is_created: false,
        change_id: changeRequest.uuid,
        updated_by_id: req.user.uuid,
        comment: "Functional Specification Documents Added",
      });
      AuditTrailRecord.create({
        audit_trail_id: audit_trail.uuid,
        documents_uploaded: JSON.stringify(documents_uploaded),
      });
    }
  }
);

///////////////////

exports.getFilesOfFunctionalSpecification = expressAsyncHandler(
  async (req, res) => {
    try {
      await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
      console.log("SharePoint Connected...".magenta.inverse.bold.underline);
      await sp.getWebEndpoint();
      const Functional_Specification_Docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/Functional_Specification`
      );
      const URS_Docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`
      );
      const Risk_Analysis_docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis`
      );
      res.json({
        data: {
          folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}/Functional_Specification`,
          Functional_Specification_Docs: getFormattedFileData(
            Functional_Specification_Docs
          ),
          URS_Docs: getFormattedFileData(URS_Docs),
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
  }
);

///////////
exports.DeleteFunctionalSpecificationFile = expressAsyncHandler(
  async (req, res) => {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    try {
      const { fileName, folder } = req.body;
      if (!fileName && !folder) {
        return res.status(400).json({ msg: "Please provide File Name" });
      }
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${req.params.request_code}/Functional_Specification/${folder}`,
        fileName: fileName,
      });
      res.json({
        msg: "File Deleted Successfully",
        success: true,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        data: error.message,
        msg: "Error while deleteing files from SharePoint",
      });
    }
  }
);
