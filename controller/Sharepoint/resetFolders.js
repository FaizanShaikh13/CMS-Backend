const { ChangeRequests, GxpAnswers } = require("../../models");
const sp = require("../../config/SPConnnection");
const colors = require("colors");
const { getFormattedFileData } = require("./sharePointController");

const URSDelete = async (changerequest, request_code, after) => {
  // const folders = [
  //   {
  //     name: "URS",
  //     children: ["URS_Docs", "Add_Docs"],
  //   },
  //   {
  //     name: "GxP",
  //     children: [],
  //   },
  //   {
  //     name: "Risk_Analysis",
  //     children: ["Risk_Analysis_docs", "Add_Docs"],
  //   },
  //   {
  //     name: "Functional_Specification",
  //     children: ["Functional_Specification_Docs", "Add_Docs"],
  //   },
  //   {
  //     name: "Development",
  //     children: ["Technical_Docs", "Add_Docs"],
  //   },
  //   {
  //     name: "UAT",
  //     children: ["Testing_Docs", "Add_Docs"],
  //   },
  // ];
  // for (const folder of folders) {
  //   await sp.deleteFolder(
  //     `${process.env.SP_DIR_PATH}/${request_code}/${folder.name}`
  //   );
  //   await sp.createFolder(
  //     `${process.env.SP_DIR_PATH}/${request_code}/${folder.name}`
  //   );
  //   for (const item of folder.children) {
  //     await sp.createFolder(
  //       `${process.env.SP_DIR_PATH}/${request_code}/${folder.name}/${item}`
  //     );
  //   }
  // }
  const folders = [
    `/URS/URS_Docs`,
    `/URS/Add_Docs`,
    "/GxP",
    "/Risk_Analysis/Risk_Analysis_docs",
    "/Risk_Analysis/Add_Docs",
    "/Functional_Specification/Functional_Specification_Docs",
    "/Functional_Specification/Add_Docs",
    "/Development/Technical_Docs",
    "/Development/Add_Docs",
    "/UAT/Testing_Docs",
    "/UAT/Add_Docs",
  ];
  for (const folder of folders) {
    const data = await getFormattedFileData(
      await sp.getContents(
        `${process.env.SP_DIR_PATH}/${request_code}/${folder}`
      )
    );
    for (const file of data) {
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${request_code}/${folder}`,
        fileName: file.name,
      });
    }
  }
  await ChangeRequests.update(
    {
      showFSR: null,
      is_document: null,
      is_training: null,
      is_sap_authorization: null,
      testing_done: null,
      code_review_required: null,
      sap_transport_number: "",
      process_documentation_update: null,
      req_training_provided: null,
      auth_chngs_verified_approved: null,
      chng_applied_prod_sys: null,
      assign_cr_to_release: null,
      risk_assessment: null,
      next_action_user: after.change_created_by.value,
      testing_done_uat: null,
    },
    {
      where: {
        request_code: request_code,
      },
    }
  );
};

const RiskAnalysisAndGxPDelete = async (changerequest, request_code, after) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const folders = [
    "/Risk_Analysis/Risk_Analysis_docs",
    "/Risk_Analysis/Add_Docs",
    "/Functional_Specification/Functional_Specification_Docs",
    "/Functional_Specification/Add_Docs",
    "/Development/Technical_Docs",
    "/Development/Add_Docs",
    "/UAT/Testing_Docs",
    "/UAT/Add_Docs",
  ];
  for (const folder of folders) {
    const data = await getFormattedFileData(
      await sp.getContents(
        `${process.env.SP_DIR_PATH}/${request_code}/${folder}`
      )
    );
    for (const file of data) {
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${request_code}/${folder}`,
        fileName: file.name,
      });
    }
  }
  await ChangeRequests.update(
    {
      showFSR: null,
      is_document: null,
      is_training: null,
      is_sap_authorization: null,
      testing_done: null,
      code_review_required: null,
      sap_transport_number: "",
      process_documentation_update: null,
      req_training_provided: null,
      auth_chngs_verified_approved: null,
      chng_applied_prod_sys: null,
      assign_cr_to_release: null,
      risk_assessment: null,
      next_action_user: after.change_created_by.value,
      testing_done_uat: null,
    },
    {
      where: {
        request_code: request_code,
      },
    }
  );
};

const FSRDelete = async (changerequest, request_code, after) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const folders = [
    "/Functional_Specification/Functional_Specification_Docs",
    "/Functional_Specification/Add_Docs",
    "/Development/Technical_Docs",
    "/Development/Add_Docs",
    "/UAT/Testing_Docs",
    "/UAT/Add_Docs",
  ];
  for (const folder of folders) {
    const data = await getFormattedFileData(
      await sp.getContents(
        `${process.env.SP_DIR_PATH}/${request_code}/${folder}`
      )
    );
    for (const file of data) {
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${request_code}/${folder}`,
        fileName: file.name,
      });
    }
  }

  await ChangeRequests.update(
    {
      showFSR: null,
      is_document: null,
      is_training: null,
      is_sap_authorization: null,
      testing_done: null,
      code_review_required: null,
      sap_transport_number: "",
      process_documentation_update: null,
      req_training_provided: null,
      auth_chngs_verified_approved: null,
      chng_applied_prod_sys: null,
      assign_cr_to_release: null,
      sap_transport_number: "",
      assign_cr_to_release: null,
      next_action_user: after.it_reponsible_user.value,
      testing_done_uat: null,
    },
    {
      where: {
        request_code: request_code,
      },
    }
  );
};

const DevelopmentDelete = async (changerequest, request_code, after) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const folders = [
    "/Development/Technical_Docs",
    "/Development/Add_Docs",
    "/UAT/Testing_Docs",
    "/UAT/Add_Docs",
  ];
  for (const folder of folders) {
    const data = await getFormattedFileData(
      await sp.getContents(
        `${process.env.SP_DIR_PATH}/${request_code}/${folder}`
      )
    );
    for (const file of data) {
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${request_code}/${folder}`,
        fileName: file.name,
      });
    }
  }
  await ChangeRequests.update(
    {
      testing_done: null,
      code_review_required: null,
      testing_done_uat: null,
      sap_transport_number: "",
      process_documentation_update: null,
      req_training_provided: null,
      auth_chngs_verified_approved: null,
      chng_applied_prod_sys: null,
      assign_cr_to_release: null,
      risk_assessment: null,
      sap_transport_number: "",
      next_action_user: after.it_reponsible_user.value,
    },
    {
      where: {
        request_code: request_code,
      },
    }
  );
};
const UATDelete = async (changerequest, request_code, after) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const folders = ["/UAT/Testing_Docs", "/UAT/Add_Docs"];
  for (const folder of folders) {
    const data = await getFormattedFileData(
      await sp.getContents(
        `${process.env.SP_DIR_PATH}/${request_code}/${folder}`
      )
    );
    for (const file of data) {
      await sp.deleteFile({
        path: `${process.env.SP_DIR_PATH}/${request_code}/${folder}`,
        fileName: file.name,
      });
    }
  }

  await ChangeRequests.update(
    {
      process_documentation_update: null,
      req_training_provided: null,
      auth_chngs_verified_approved: null,
      chng_applied_prod_sys: null,
      assign_cr_to_release: null,
      sap_transport_number: "",
      next_action_user: after.change_created_by.value,
      testing_done_uat: null,
      testing_done: null,
      code_review_required: null,
    },
    {
      where: {
        request_code: request_code,
      },
    }
  );
};

const resetFolder = {
  1: URSDelete,
  2: RiskAnalysisAndGxPDelete,
  3: RiskAnalysisAndGxPDelete,
  5: FSRDelete,
  7: DevelopmentDelete,
  8: UATDelete,
};
module.exports = resetFolder;
