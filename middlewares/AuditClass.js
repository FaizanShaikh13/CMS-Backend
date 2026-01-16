const { AuditTrailRecord, AuditTrail: AuditTrailModel } = require("../models");

class AuditTrail {
  constructor(obj) {
    //strig variables
    this.short_description = obj.short_description ? obj.short_description : "";
    this.description = obj.description ? obj.description : "";
    this.sap_transport_number = obj.sap_transport_number
      ? obj.sap_transport_number
      : "";
    this.from_inc_value = obj.from_inc_value ? obj.from_inc_value : "";
    this.former_cr_number = obj.former_cr ? obj.former_cr.request_code : "";

    //boolean variables
    this.is_document = obj.is_document;
    this.is_training = obj.is_training;
    this.is_sap_authorization = obj.is_sap_authorization;
    this.testing_done = obj.testing_done;
    this.code_review_required = obj.code_review_required;
    this.process_documentation_update = obj.process_documentation_update;
    this.req_training_provided = obj.req_training_provided;
    this.auth_chngs_verified_approved = obj.auth_chngs_verified_approved;
    this.chng_applied_prod_sys = obj.chng_applied_prod_sys;
    this.showFSR = obj.showFSR;
    this.risk_assessment = obj.risk_assessment;
    this.testing_done_uat = obj.testing_done_uat;
    this.is_parked= obj.is_parked

    // object
    this.change_location = obj.change_location
      ? obj.change_location
      : { value: "", label: "-" };
    this.change_business_process = obj.change_business_process
      ? obj.change_business_process
      : { value: "", label: "-" };
    this.change_created_by = obj.change_created_by
      ? obj.change_created_by
      : { value: "", label: "-" };
    this.process_expert_user = obj.process_expert_user
      ? obj.process_expert_user
      : { value: "", label: "-" };
    this.it_reponsible_user = obj.it_reponsible_user
      ? obj.it_reponsible_user
      : { value: "", label: "-" };
    this.change_configuration_item = obj.change_configuration_item
      ? obj.change_configuration_item
      : { value: "", label: "-" };
    this.change_status = obj.change_status
      ? obj.change_status
      : { value: "", label: "-" };
    this.change_technical_process = obj.change_technical_process
      ? obj.change_technical_process
      : { value: "", label: "-" };
    this.releas_assign_to_change = obj.releas_assign_to_change
      ? obj.releas_assign_to_change
      : { value: "", label: "-" };
    this.on_behalf_of_user = obj.on_behalf_of_user
      ? obj.on_behalf_of_user
      : { value: "", label: "-" };
    this.development_status = obj.development_status_change
      ? obj.development_status_change
      : { value: "", label: "-" };
  }

  async getAuditTrailRecords(before, user, audit_trail_uuid) {
    let auditTrailRecords = [];
    for (const [key, value] of Object.entries(before)) {
      console.log(key, "=>>>>>>>>>", value);
      if (typeof this[key] === "string" && this[key] !== before[key]) {
        auditTrailRecords = [
          ...auditTrailRecords,
          {
            field: fieldMap[key],
            before: before[key] !== "" ? before[key] : "-",
            after: this[key] !== "" ? this[key] : "-",
          },
        ];
      } else if (typeof this[key] === "boolean" && this[key] !== before[key]) {
        auditTrailRecords = [
          ...auditTrailRecords,
          {
            field: fieldMap[key],
            before:
              before[key] === null ? "-" : before[key] === true ? "Yes" : "No",
            after: this[key] === null ? "-" : this[key] === true ? "Yes" : "No",
          },
        ];
      } else if (typeof this[key] === "object" && this[key] && before[key]) {
        if (this[key].value !== before[key].value) {
          auditTrailRecords = [
            ...auditTrailRecords,
            {
              field: fieldMap[key],
              before: before[key] ? before[key].label : "-",
              after: this[key] ? this[key].label : "-",
            },
          ];
        }
      }
    }

    if (auditTrailRecords.length > 0) {
      await AuditTrailRecord.bulkCreate(
        auditTrailRecords.map((item) => ({
          ...item,
          audit_trail_id: audit_trail_uuid,
        }))
      );
    }
  }
}

module.exports = AuditTrail;

const fieldMap = {
  short_description: "Short Description",
  description: "Description",
  sap_transport_number: "Sap Transport Number (s)",
  from_inc_value: "Source of CR",
  former_cr_number: "Results from former CR",

  //boolean variables
  is_document: "Document Update",
  is_training: "Training",
  is_sap_authorization: "SAP Authorization Change",
  testing_done: "Testing Done",
  is_parked:"Is Parked",
  code_review_required: "Code Review Required?",
  process_documentation_update: "Process/System Documentation updated",
  req_training_provided: "Required Training Provided",
  auth_chngs_verified_approved: "Authorization Changes Verified And Approved",
  chng_applied_prod_sys: "Change Applied to Productive System",
  showFSR: "Functional Specification Required",
  risk_assessment: "Risk Assessment Required",
  testing_done_uat: "Testing, Incl. Negative Testing, Done and Documented",
  // object
  change_location: "Scope",
  change_business_process: "Business Process",
  change_created_by: "Requester",
  process_expert_user: "Process Expert",
  it_reponsible_user: "IT Responsible",
  change_configuration_item: "Configuration Items",
  change_status: "Status",
  change_technical_process: "Technical Process",
  releas_assign_to_change: "Assign CR to Release",
  on_behalf_of_user: "On Behalf of User",
  development_status: "Status",
};
