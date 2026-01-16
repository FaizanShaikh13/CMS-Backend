const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const { getFormattedFileData } = require("./sharePointController");
const color = require("colors");
const { Op } = require("sequelize");
const {
  ApprovalLogs, ChangeRequests, Statuses
} = require("../../models");

exports.getFilesOfQMA = expressAsyncHandler(async (req, res) => {
  try {
    const changerequest = await ChangeRequests.findOne({
        where: {
            request_code :  req.params.request_code
        },
        include: this.include,
        attributes: ["uuid"],
    });
    const approval_data = await ApprovalLogs.count({
        where: {
        "t_change_request_id": changerequest.uuid,
        "$approval_status.order$": {
            [Op.eq]: 4,
        },
        },
        include: [
            {
                model: Statuses,
                as: "approval_status",
                attributes: [["status_name", "label"], "order"],
            },
        ],
    });
    const qma_passed = approval_data ? true : false;
    if (qma_passed) {
        await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
        console.log("SharePoint Connected...".magenta.inverse.bold.underline);
        await sp.getWebEndpoint();

        const URS_Docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`
        );
        const gxp_doc = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/GxP`
        );
        const Risk_Analysis_docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis`
        );
        res.json({
            data: {
                folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}`,
                URS_Docs: getFormattedFileData(URS_Docs),
                Risk_Analysis_docs: getFormattedFileData(Risk_Analysis_docs),
                gxp_doc: getFormattedFileData(gxp_doc),
                qma_passed
            },
            success: true,
        });
    }else{
        res.json({
            data: {
                qma_passed
            },
            success: true,
        });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: error.message,
      msg: "Error while getting files from SharePoint",
    });
  }
});
