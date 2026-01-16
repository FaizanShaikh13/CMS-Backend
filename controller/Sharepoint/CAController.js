const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");
const { getFormattedFileData } = require("./sharePointController");

exports.getFilesforCA = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const URS_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`
    );
    const Functional_Specification_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Functional_Specification`
    );
    const Technical_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Development`
    );
    const Testing_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/UAT`
    );
    const Risk_Analysis_docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Risk_Analysis`
    );
    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}`,
        URS_Docs: getFormattedFileData(URS_Docs),
        Risk_Analysis_docs: getFormattedFileData(Risk_Analysis_docs),
        Technical_Docs: getFormattedFileData(Technical_Docs),
        Functional_Specification_Docs: getFormattedFileData(
          Functional_Specification_Docs
        ),
        Testing_Docs: getFormattedFileData(Testing_Docs),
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
