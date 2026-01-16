const express = require("express");

const {
  getFilesOfURS,
  postFileUplaodURS,
} = require("../../controller/Sharepoint/URSController");
const {
  getFilesOfFunctionalSpecification,
  postFilesUpdateFunctionalSpecification,
} = require("../../controller/Sharepoint/FSController");
const { getFilesOfGxP } = require("../../controller/Sharepoint/GXPController");
const { getFilesOfQMA } = require("../../controller/Sharepoint/QMAController");
const {
  getFilesOfRiskAnalysis,
  postFileUplaodRA,
} = require("../../controller/Sharepoint/RiskAnalysisController");
const {
  getFilesOfDevelopment,
  postFileUpdateDevelopmet,
} = require("../../controller/Sharepoint/DevelopmentController");
const {
  getChangeReviewBoard,
  manageSPPermissions,
} = require("../../controller/Sharepoint/sharePointController");
const {
  getFilesOfUAT,
  uploadFilesToUAT,
} = require("../../controller/Sharepoint/UATController");
const { getFilesforCA } = require("../../controller/Sharepoint/CAController");

const router = express.Router();

//get URS
router.route("/URS/:request_code").get(getFilesOfURS).post(postFileUplaodURS);
// get FRS
router
  .route("/functional-specification/:request_code")
  .get(getFilesOfFunctionalSpecification)
  .post(postFilesUpdateFunctionalSpecification);
//get GxP
router.route("/GxP/:request_code").get(getFilesOfGxP);
// get QMA
router.route("/QMA/:request_code").get(getFilesOfQMA);
//get Risk Analysis
router
  .route("/risk-analysis/:request_code")
  .get(getFilesOfRiskAnalysis)
  .post(postFileUplaodRA);
//get Development
router
  .route("/development/:request_code")
  .get(getFilesOfDevelopment)
  .post(postFileUpdateDevelopmet);
//get UAT
router.route("/UAT/:request_code").get(getFilesOfUAT).post(uploadFilesToUAT);
//get CRB
router.route("/change-review-board/:request_code").get(getChangeReviewBoard);
// get Compliance Approval
router.route("/compliance-approval/:request_code").get(getFilesforCA);
//manage permissions
router.route("/permission").post(manageSPPermissions);

module.exports = router;
