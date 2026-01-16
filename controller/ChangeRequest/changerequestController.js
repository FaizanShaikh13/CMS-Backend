// const sequilize = require("sequelize");
const { Op, literal, col, where } = require("sequelize");
const expressAsyncHandler = require("express-async-handler");
const sendMail = require("../../utils/SendEmail");
const colors = require("colors");
const moment = require("moment");
const {
  ApprovalLogs,
  User,
  ConfigurationItems,
  ChangeRequests,
  BusinessProcess,
  TechnicalProcess,
  Statuses,
  Location,
  Releases,
  AuditTrailRecord,
  AuditTrail,
  Email,
  SystemLandscape,
  DevelopmentStatus,
  Groups,
  Roles,
  AssignGroups,
  GxpQuestions,
  GxpAnswers,
  sequelize,
  FunctionalSpecificationStatus,
  BusinessProcessTypes,
  DelegateUser,
  Project,
  ChangeBusinessCase,
  BuisnessProcessRole,
} = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const {
  createFoldersAtSharePoint,
  getFormattedFileData,
} = require("../Sharepoint/sharePointController");

const AuditTrailClass = require("../../middlewares/AuditClass");
const getHTML = require("../../utils/getHTML");
const ActionPending = require("../../utils/actionHTML");
const RejectHTML = require("../../utils/rejectedHTML");
const fs = require("fs");
const spPowerBi = require("../../config/SPConnnectionPowerBI");
const sp = require("../../config/SPConnnection");
const { getDelgatedUsers } = require("../../utils/getDelgatedUsers");
const {
  deleteChangeBusinessCase,
  createBuisnessCaseAuditTrail,
} = require("../admin/changebusinesscaseController");
const getOrder = (query) => {
  let order = [];
  if (query.order) {
    let modelAlias = query.order[0].includes(".")
      ? query.order[0].split(".")[0]
      : query.order[0];
    if (query.order[0].includes(".") && modelOrderObj[modelAlias]) {
      order = [[...modelOrderObj[modelAlias], query.order[1]]];
    } else {
      order = [query.order];
    }
  }
  return order.length ? order : null;
};

const modelQueryLabelObj = {
  change_location: "location_name",
  change_technical_process: "technical_process_name",
  change_status: "status_name",
  next_user: "ad_logon_name",
  change_created_by: "ad_logon_name",
  change_business_process: "business_process_name",
  change_configuration_item: "configuration_item_name",
  process_expert_user: "ad_logon_name",
  it_reponsible_user: "ad_logon_name",
  releas_assign_to_change: "release_name",
  assign_to_project: "name",
  on_behalf_of_user: "ad_logon_name",
};
const queryBuilder = (text, filters) => {
  let obj = {};
  if (text) {
    let term = `%${text.replace(/-/g, " ")}%`;
    obj = {
      [Op.or]: {
        "request_code": literal(
          `LOWER([ChangeRequests].[request_code]) LIKE LOWER(N'${term}') OR LOWER([ChangeRequests].[request_code]) LIKE LOWER(N'%${text}%')`
        ),
        "from_inc_value": literal(
          `LOWER([ChangeRequests].[from_inc_value]) LIKE LOWER(N'${term}') OR LOWER([ChangeRequests].[from_inc_value]) LIKE LOWER(N'%${text}%')`
        ),
        "short_description": literal(
          `LOWER([ChangeRequests].[short_description]) LIKE LOWER(N'${term}') OR LOWER([ChangeRequests].[short_description]) LIKE LOWER(N'%${text}%')`
        ),
        "$[change_created_by].[email]$": literal(
          `LOWER([change_created_by].[email]) LIKE LOWER(N'${term}') OR LOWER([change_created_by].[email]) LIKE LOWER(N'%${text}%')`
        ),
        "$[change_created_by].[ad_logon_name]$": literal(
          `LOWER([change_created_by].[ad_logon_name]) LIKE LOWER(N'${term}') OR LOWER([change_created_by].[ad_logon_name]) LIKE LOWER(N'%${text}%')`
        ),
        "$[next_user].[email]$": literal(
          `LOWER([next_user].[email]) LIKE LOWER(N'${term}') OR LOWER([next_user].[email]) LIKE LOWER(N'%${text}%')`
        ),
        "$[next_user].[ad_logon_name]$": literal(
          `LOWER([next_user].[ad_logon_name]) LIKE LOWER(N'${term}') OR LOWER([next_user].[ad_logon_name]) LIKE LOWER(N'%${text}%')`
        ),
        "$[on_behalf_of_user].[email]$": literal(
          `LOWER([on_behalf_of_user].[email]) LIKE LOWER(N'${term}') OR LOWER([on_behalf_of_user].[email]) LIKE LOWER(N'%${text}%')`
        ),
        "$[on_behalf_of_user].[ad_logon_name]$": literal(
          `LOWER([on_behalf_of_user].[ad_logon_name]) LIKE LOWER(N'${term}') OR LOWER([on_behalf_of_user].[ad_logon_name]) LIKE LOWER(N'%${text}%')`
        ),
        "$[change_status].[status_name]$": literal(
          `LOWER([change_status].[status_name]) LIKE LOWER(N'${term}') OR LOWER([change_status].[status_name]) LIKE LOWER(N'%${text}%')`
        ),
        "created_at": literal(
          `CONVERT ( VARCHAR, [ChangeRequests].[created_at], 106 ) LIKE '${term}'`
        ),
        "former_cr_id": literal(
          `LOWER([former_cr].[request_code]) LIKE LOWER(N'${term}') OR LOWER([former_cr].[request_code]) LIKE LOWER(N'%${text}%')`
        ),
        // "is_parked": literal(
        //   `LOWER(CASE [ChangeRequests].[is_parked] WHEN 1 THEN N'CR Parked' END) LIKE LOWER(N'${term}') OR LOWER(CASE [ChangeRequests].[is_parked] WHEN 1 THEN N'CR Parked' END) LIKE LOWER(N'%${text}%')`
        // ),
      },
    };
  }

  if (filters && filters.length) {
    if (!obj[Op.and]) {
      obj = {
        [Op.and]: {},
      };
    }
    for (let filter of filters) {
      filter = JSON.parse(filter);
      let modelAlias = filter.column.includes(".")
        ? filter.column.split(".")[0] +
          "." +
          (filter.field ?? filter.column.split(".")[1])
        : `ChangeRequests.${filter.column}`;
      filter.value = Array.isArray(filter.value)
        ? filter.value.map((item) => item.replace("'", `''`))
        : filter.value.replace("'", `''`);
      if (obj[Op.and]) {
        if (["updated_at", "created_at"].includes(modelAlias)) {
          obj[Op.and][`[ChangeRequests].[${modelAlias}]`] = literal(
            `(CONVERT(date, [ChangeRequests].[${modelAlias}]) ${filter.operator} CONVERT(date, '${filter.value}'))`
          );
        } else if (modelAlias.startsWith("next_user")) {
          obj[Op.and][Op.or] = {
            [`next_user.ad_logon_name`]: literal(
              `(LOWER(next_user.ad_logon_name) LIKE LOWER(N'%${filter.value}%'))`
            ),
            [`assigned_group.group_name`]: literal(
              `(LOWER(assigned_group.group_name) LIKE LOWER(N'%${filter.value}%'))`
            ),
          };
        } else {
          if (modelAlias.startsWith("change_created_by")) {
            modelAlias = modelAlias.replace(
              "change_created_by",
              "[ApprovalLogs->User]"
            );
          }
          if (filter.operator === "contains") {
            if (filter.column === "is_parked") {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(value === "Yes" ? 1 : 0);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} in (${values.join(",")}) ${filter.value.includes("No") ? `OR ${modelAlias} IS NULL` : ''})`
                );
                obj[Op.and][`[ChangeRequests].[is_rejected]`] = literal(
                  `([ChangeRequests].[is_rejected] = 0)`
                );
              }
            } else if (filter.column === "is_rejected") {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(value === "Yes" ? 1 : 0);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} in (${values.join(",")}))`
                );
                obj[Op.and][`[ChangeRequests].[is_parked]`] = literal(
                  `([ChangeRequests].[is_parked] = 0 OR [ChangeRequests].[is_parked] IS NULL)`
                );
              }
            } else if (Array.isArray(filter.value)) {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(`'${value}'`);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} in (${values.join(",")}))`
                );
              }
            } else {
              obj[Op.and][`${modelAlias}`] = literal(
                `(LOWER(${modelAlias}) LIKE LOWER(N'%${filter.value}%'))`
              );
            }
          } else if (filter.operator === "not in") {
            if (filter.column === "is_parked") {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(value === "Yes" ? 1 : 0);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} not in (${values.join(",")}) ${filter.value.includes("No") ? `AND ${modelAlias} IS NOT NULL` : ''})`
                );
                obj[Op.and][`[ChangeRequests].[is_rejected]`] = literal(
                  `([ChangeRequests].[is_rejected] = 0)`
                );
              }
            } else if (filter.column === "is_rejected") {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(value === "Yes" ? 1 : 0);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} not in (${values.join(",")}))`
                );
                obj[Op.and][`[ChangeRequests].[is_parked]`] = literal(
                  `([ChangeRequests].[is_parked] = 0 OR [ChangeRequests].[is_parked] IS NULL)`
                );
              }
            } else if (Array.isArray(filter.value)) {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(`'${value}'`);
                }
                obj[Op.and][`${modelAlias}`] = literal(
                  `(${modelAlias} not in (${values.join(",")}))`
                );
              }
            } else {
              obj[Op.and][`${modelAlias}`] = literal(
                `(LOWER(${modelAlias}) NOT  LIKE LOWER(N'%${filter.value}%'))`
              );
            }
          } else {
            obj[Op.and][`${modelAlias}`] = literal(
              `${modelAlias} ${filter.operator} '${filter.value}'`
            );
          }
        }
      }
    }
  }
  if (filters && !filters.length && !text) {
    obj = {};
  }
  console.log(obj[Op.and]);
  return obj;
};

const modelOrderObj = {
  change_location: [
    {
      model: Location,
      as: "change_location",
    },
    "location_name",
  ],
  change_technical_process: [
    { model: TechnicalProcess, as: "change_technical_process" },
    "technical_process_name",
  ],
  change_status: [{ model: Statuses, as: "change_status" }, "status_name"],
  next_user: [{ model: User, as: "next_user" }, "ad_logon_name"],
  change_created_by: [
    { model: User, as: "change_created_by" },
    "ad_logon_name",
  ],
  change_business_process: [
    { model: BusinessProcess, as: "change_business_process" },
    "business_process_name",
  ],
  change_configuration_item: [
    { model: ConfigurationItems, as: "change_configuration_item" },
    "configuration_item_name",
  ],
  process_expert_user: [
    { model: User, as: "process_expert_user" },
    "ad_logon_name",
  ],
  it_reponsible_user: [
    { model: User, as: "it_reponsible_user" },
    "ad_logon_name",
  ],
  releas_assign_to_change: [
    { model: Releases, as: "releas_assign_to_change" },
    "release_name",
  ],
  assign_to_project: [{ model: Project, as: "assign_to_project" }, "name"],
  on_behalf_of_user: [
    { model: User, as: "on_behalf_of_user" },
    "ad_logon_name",
  ],
  start_log: [{ model: ApprovalLogs, as: "start_log" }, "created_at"],
};

exports.include = [
  {
    model: ChangeRequests,
    as: "former_cr",
    attributes: ["request_code", "uuid"],
  },
  {
    model: Location,
    as: "change_location",
    attributes: [
      ["location_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: DevelopmentStatus,
    as: "development_status_change",
    attributes: [
      ["development_status", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: BusinessProcess,
    as: "change_business_process",
    attributes: [
      ["business_process_name", "label"],
      ["uuid", "value"],
      "business_process_type",
    ],
    include: [
      {
        model: User,
        as: "global_business_process_expert_user",
        attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
      },
      {
        model: BuisnessProcessRole,
        as: "fk_business_process_role_id",
        attributes: [
          ["role_name", "label"],
          ["uuid", "value"],
        ],
      },
    ],
  },
  {
    model: User,
    as: "change_created_by",
    attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
  },
  {
    model: User,
    as: "next_user",
    attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
  },
  {
    model: User,
    as: "on_behalf_of_user",
    attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
  },
  {
    model: User,
    as: "process_expert_user",
    attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
  },
  {
    model: User,
    as: "it_reponsible_user",
    attributes: [["ad_logon_name", "label"], ["uuid", "value"], "email"],
  },
  {
    model: AssignGroups,
    as: "assigned_group",
    attributes: [
      ["group_name", "label"],
      ["uuid", "value"],
    ],
    include: {
      model: User,
      as: "users",
      through: { attributes: [] },
      attributes: ["email", "ad_logon_name", "uuid"],
    },
  },

  {
    model: ConfigurationItems,
    as: "change_configuration_item",
    attributes: [
      ["configuration_item_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: Statuses,
    as: "change_status",
    attributes: [
      ["status_name", "label"],
      [
        literal(
          `CASE WHEN [ChangeRequests].[is_parked] = 1 THEN  'CR Parked (Stage: ' + [change_status].[status_name] + ') ' ELSE [change_status].[status_name] END`
        ),
        "table_label",
      ],
      ["uuid", "value"],
      "order",
    ],
  },
  {
    model: TechnicalProcess,
    as: "change_technical_process",
    attributes: [
      ["technical_process_name", "label"],
      ["uuid", "value"],
    ],
    include: [
      {
        model: SystemLandscape,
        as: "tech_system_landscape",
        attributes: [
          ["system_landscape", "landscape"],
          ["uuid", "value"],
        ],
      },
    ],
  },
  {
    model: Releases,
    as: "releas_assign_to_change",
    attributes: [
      ["release_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: Project,
    as: "assign_to_project",
    attributes: [
      ["name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: GxpAnswers,
    required: false,
    where: {
      answer: 1,
    },
    attributes: [],
  },
  {
    model: FunctionalSpecificationStatus,
    as: "functional_specification_status_change",
    attributes: [
      ["functional_specification_status", "label"],
      ["uuid", "value"],
    ],
  },
  // {
  //   model: ChangeBusinessCase,
  //   as:"change_business_case",
  //   attributes: ["uuid","one_time_license_costs","annual_business_costs","annual_business_benefits","type","status_id"],
  // },
];

exports.group = [
  "ChangeRequests.uuid",
  "ChangeRequests.request_code",
  "ChangeRequests.short_description",
  "ChangeRequests.description",
  "ChangeRequests.next_action_user",
  "ChangeRequests.t_business_process_id",
  "ChangeRequests.t_technical_process_id",
  "ChangeRequests.t_configuration_item_id",
  "ChangeRequests.on_behalf_of_user_id",
  "ChangeRequests.process_expert_user_id",
  "ChangeRequests.it_reponsible_user_id",
  "ChangeRequests.active",
  "ChangeRequests.id",
  "ChangeRequests.is_rejected",
  "ChangeRequests.location",
  "ChangeRequests.t_status_id",
  "ChangeRequests.is_document",
  "ChangeRequests.is_training",
  "ChangeRequests.is_sap_authorization",
  "ChangeRequests.assign_cr_to_release",
  "ChangeRequests.testing_done",
  "ChangeRequests.sap_transport_number",
  "ChangeRequests.process_documentation_update",
  "ChangeRequests.req_training_provided",
  "ChangeRequests.auth_chngs_verified_approved",
  "ChangeRequests.chng_applied_prod_sys",
  "ChangeRequests.showFSR",
  "ChangeRequests.from_inc",
  "ChangeRequests.is_rework",
  "ChangeRequests.from_inc_value",
  "ChangeRequests.risk_assessment",
  "ChangeRequests.testing_done_uat",
  "ChangeRequests.development_status",
  "ChangeRequests.t_assign_group_id",
  "ChangeRequests.created_at",
  "ChangeRequests.updated_at",
  "ChangeRequests.created_by",
  "ChangeRequests.updated_by",
  "ChangeRequests.cr_version",
  "ChangeRequests.former_cr_id",
  "ApprovalLogs.uuid",
  "ApprovalLogs.action_type",
  "ApprovalLogs.comment",
  "ApprovalLogs.t_change_request_id",
  "ApprovalLogs.approval_user_id",
  "ApprovalLogs.assigned_to_user_id",
  "ApprovalLogs.active",
  "ApprovalLogs.t_status_id",
  "ApprovalLogs.rejected_t_status_id",
  "ApprovalLogs.created_at",
  "ApprovalLogs.updated_at",
  "ApprovalLogs.created_by",
  "ApprovalLogs.updated_by",
  "ApprovalLogs.requester_id",
  "ApprovalLogs.on_behalf_of_user_id",
  "ApprovalLogs.it_responsible_id",
  "ApprovalLogs.process_expert_id",
  "ApprovalLogs.t_change_request_id ",
  "ApprovalLogs->User.uuid",
  "ApprovalLogs->User.ad_logon_name",
  "change_location.uuid",
  "change_location.location_name",
  "change_location.uuid",
  "development_status_change.uuid",
  "development_status_change.development_status",
  "development_status_change.uuid",
  "change_business_process.uuid",
  "change_business_process.business_process_name",
  "change_business_process.business_process_type",
  "change_business_process.uuid",
  "change_business_process->global_business_process_expert_user.uuid",
  "change_business_process->global_business_process_expert_user.ad_logon_name",
  "change_business_process->global_business_process_expert_user.uuid",
  "change_business_process->global_business_process_expert_user.email",
  "change_business_process->fk_business_process_role_id.uuid",
  "change_business_process->fk_business_process_role_id.role_name",
  "change_created_by.uuid",
  "change_created_by.ad_logon_name",
  "change_created_by.uuid",
  "change_created_by.email",
  "next_user.uuid",
  "next_user.ad_logon_name",
  "next_user.uuid",
  "next_user.email",
  "on_behalf_of_user.uuid",
  "on_behalf_of_user.ad_logon_name",
  "on_behalf_of_user.uuid",
  "on_behalf_of_user.email",
  "process_expert_user.uuid",
  "process_expert_user.ad_logon_name",
  "process_expert_user.uuid",
  "process_expert_user.email",
  "it_reponsible_user.uuid",
  "it_reponsible_user.ad_logon_name",
  "it_reponsible_user.uuid",
  "it_reponsible_user.email",
  "assigned_group.uuid",
  "assigned_group.group_name",
  "assigned_group->users.email",
  "assigned_group->users.ad_logon_name",
  "assigned_group->users.uuid",
  "change_configuration_item.uuid",
  "change_configuration_item.configuration_item_name",
  "change_configuration_item.uuid",
  "change_status.uuid",
  "change_status.status_name",
  "change_status.uuid",
  "change_status.order",
  "change_technical_process.uuid",
  "change_technical_process.technical_process_name",
  "change_technical_process.uuid",
  "change_technical_process->tech_system_landscape.uuid",
  "change_technical_process->tech_system_landscape.system_landscape",
  "change_technical_process->tech_system_landscape.uuid",
  "releas_assign_to_change.uuid",
  "releas_assign_to_change.release_name",
  "releas_assign_to_change.uuid",
  "assign_to_project.uuid",
  "assign_to_project.name",
  "functional_specification_status_change.uuid",
  "functional_specification_status_change.functional_specification_status",
  "former_cr.uuid",
  "former_cr.request_code",
  "ChangeRequests.is_parked",
  "ChangeRequests.code_review_required",
  "ChangeRequests.code_reviewed_and_approved",
];
exports.defaultAttributesForChangeRequest = [
  "uuid",
  "request_code",
  "short_description",
  "description",
  "next_action_user",
  "t_business_process_id",
  "t_technical_process_id",
  "t_configuration_item_id",
  "on_behalf_of_user_id",
  "process_expert_user_id",
  "it_reponsible_user_id",
  "active",
  "id",
  "is_rejected",
  "location",
  "t_status_id",
  "is_document",
  "is_training",
  "is_sap_authorization",
  "assign_cr_to_release",
  "testing_done",
  "sap_transport_number",
  "process_documentation_update",
  "req_training_provided",
  "auth_chngs_verified_approved",
  "chng_applied_prod_sys",
  "showFSR",
  "from_inc",
  "is_rework",
  "from_inc_value",
  "risk_assessment",
  "testing_done_uat",
  "development_status",
  "t_assign_group_id",
  "created_at",
  "updated_at",
  "created_by",
  "updated_by",
  "cr_version",
  "former_cr_id",
  "is_parked",
  "code_review_required",
  "code_reviewed_and_approved",
];
//// get single change //////
exports.getSingleChange = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  let query = uuid
    ? {
        where: {
          request_code: uuid,
        },
      }
    : {};
  const changerequests = JSON.parse(
    JSON.stringify(
      await ChangeRequests.findOne({
        ...query,
        include: [
          ...this.include,
          {
            model: AssignGroups,
            as: "assigned_group",
            attributes: [
              ["group_name", "label"],
              ["uuid", "value"],
            ],
            include: {
              model: User,
              as: "users",
              through: { attributes: [] },
              attributes: ["email", "ad_logon_name", "uuid"],
            },
          },
          {
            model: ApprovalLogs,
            as: "change_initiation_user_infos",
            include: [
              {
                model: User,
                as: "requester",
                attributes: ["email", "ad_logon_name", "uuid"],
              },
              {
                model: User,
                as: "on_behalf_of_user",
                attributes: ["email", "ad_logon_name", "uuid"],
              },
              {
                model: User,
                as: "it_responsible",
                attributes: ["email", "ad_logon_name", "uuid"],
              },
              {
                model: User,
                as: "process_expert",
                attributes: ["email", "ad_logon_name", "uuid"],
              },
              {
                model: Statuses,
                as: "approval_status",
                attributes: ["uuid", "status_name", "order"],
              },
            ],
          },
          {
            model: ChangeBusinessCase,
            as: "change_business_case",
            attributes: [
              "uuid",
              "one_time_license_costs",
              "annual_business_costs",
              "annual_business_benefits",
              "status_id",
              [
                literal("[change_business_case->particular_status].[order]"),
                "order",
              ],
            ],
            include: [
              {
                model: Statuses,
                as: "particular_status",
                attributes: ["order"],
              },
            ],
          },
        ],
        order: [
          ["created_at", "DESC"],
          ["change_business_case", "created_at", "DESC"],
        ],
      })
    )
  );

  if (!changerequests) {
    return res.status(404).json({
      success: false,
      msg: "Change not found",
    });
  }

  const approval_data = JSON.parse(
    JSON.stringify(
      await ApprovalLogs.findOne({
        where: {
          t_change_request_id: changerequests.uuid,
          action_type: "Approved",
        },
        include: [
          {
            model: Statuses,
            as: "approval_status",
            attributes: [["status_name", "label"], ["uuid", "value"], "order"],
          },
          {
            model: User,
            as: "approval_created_by",
            attributes: [
              ["ad_logon_name", "label"],
              ["uuid", "value"],
              "email",
            ],
          },
        ],
        order: [["created_at", "DESC"]],
      })
    )
  );
  return res.status(200).json({
    success: true,
    data: {
      ...changerequests,
      approval_data,
      urs_url:
        changerequests.change_status.order === -1 &&
        `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${changerequests.request_code}/URS`,
    },
  });
});
////Create Change request///
exports.createChangeRequest = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  let changeRequest = null;
  try {
    ////////////////////////////////////////////////////////////////////////////

    if (req.body.short_description.length < 6) {
      return res.status(400).json({
        success: false,
        msg: `Short Description should be at least 6 characters long`,
      });
    }
    if (req.body.short_description.length > 150) {
      return res.status(400).json({
        success: false,
        msg: `Short Description is too long. Expected: 150 characters max, Given: ${req.body.short_description.length}`,
      });
    }
    if (req.body.description.length < 6) {
      return res.status(400).json({
        success: false,
        msg: `Description should be at least 6 characters long`,
      });
    }

    const status = await Statuses.findOne({
      where: { order: req.body.t_status_id },
    });
    if (!status) {
      return res.status(404).json({
        success: false,
        msg: `There is no statuses as ${req.body.t_status_id}`,
      });
    }
    req.body.t_status_id = status.uuid;
    req.body.url = process.env.FRONTEND_BASE_URL
      ? process.env.FRONTEND_BASE_URL
      : "-";

    const before = new AuditTrailClass({});
    /////////////////////////////////////////////////////

    if (req.body.comment && req.body.comment.length < 6) {
      return res.status(400).json({
        success: false,
        msg: `Comment should be at least 6 characters long`,
      });
    }
    if (req.body.request_code && req.body.foldersCreated) {
      changeRequest = await ChangeRequests.findOne({
        where: {
          request_code: req.body.request_code,
        },
      });

      await changeRequest.update({
        ...req.body,
        created_by: req.body.on_behalf_of_user_id
          ? req.body.on_behalf_of_user_id
          : req.user.uuid,
        next_action_user: req.body.process_expert_user_id,
      });
    } else {
      changeRequest = await ChangeRequests.create({
        ...req.body,
        created_by: req.body.on_behalf_of_user_id
          ? req.body.on_behalf_of_user_id
          : req.user.uuid,
        id: undefined,
        request_code: undefined,
      });

      if (!req.body.request_code && !req.body.foldersCreated) {
        await createFoldersAtSharePoint(changeRequest.request_code);
      }
    }

    changeRequest = await ChangeRequests.findOne({
      where: {
        uuid: changeRequest.uuid,
      },
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          as: "change_initiation_user_infos",
          include: [
            {
              model: User,
              as: "requester",
              attributes: ["email", "ad_logon_name", "uuid"],
            },
            {
              model: User,
              as: "on_behalf_of_user",
              attributes: ["email", "ad_logon_name", "uuid"],
            },
            {
              model: User,
              as: "it_responsible",
              attributes: ["email", "ad_logon_name", "uuid"],
            },
            {
              model: User,
              as: "process_expert",
              attributes: ["email", "ad_logon_name", "uuid"],
            },
          ],
        },
      ],
    });

    const { cc, ccLabel } = await getDelgatedUsers([
      changeRequest.change_created_by.email,
      changeRequest.process_expert_user.email,
      changeRequest.change_business_process.global_business_process_expert_user
        .dataValues.email,
    ]);
    if (!changeRequest.former_cr_id) {
      sendMail({
        to: [changeRequest.process_expert_user.email],
        // cc:
        //   changeRequest.change_location.dataValues.label === "Global" &&
        //   changeRequest.process_expert_user.email !==
        //     changeRequest.change_business_process
        //       .global_business_process_expert_user.dataValues.email
        //     ? [
        //         changeRequest.change_created_by.email,
        //         changeRequest.change_business_process
        //           .global_business_process_expert_user.dataValues.email,
        //       ]
        //     : [changeRequest.change_created_by.email],
        cc: [
          changeRequest.change_created_by.email,
          changeRequest.change_business_process
            .global_business_process_expert_user.dataValues.email,
          ...cc,
        ],
        subject: `CR Initated | Pending for Approval | ${changeRequest.request_code}`,
        html: getHTML(
          {
            request_code: changeRequest.request_code,
            business_process:
              changeRequest.change_business_process.dataValues.label,
            technical_process:
              changeRequest.change_technical_process.dataValues.label,
            config_item: changeRequest.change_configuration_item
              ? changeRequest.change_configuration_item.dataValues.label
              : "",
            scope: changeRequest.change_location.dataValues.label,
            short_desc: changeRequest.short_description,
            action: `New request has been raised by ${
              changeRequest.change_created_by.dataValues.label
            } ${
              changeRequest.change_configuration_item
                ? "for " +
                  changeRequest.change_configuration_item.dataValues.label
                : ""
            }`,
            next_action:
              "Review and approve or reject the initiated Change Request",
          },
          `${
            process.env.FRONTEND_BASE_URL
          }/requests/${changeRequest.change_status.dataValues.label
            .replace(/ /g, "-")
            .toLowerCase()}/${changeRequest.request_code}`
        ),
      });
    }

    const after = new AuditTrailClass(
      JSON.parse(JSON.stringify(changeRequest))
    );
    let audit_trail;

    if (req.body.request_code && req.body.foldersCreated) {
      audit_trail = await AuditTrail.findOne({
        where: { change_id: changeRequest.uuid },
        order: [["created_at", "DESC"]],
      });
    } else {
      audit_trail = await AuditTrail.create({
        is_created: true,
        change_id: changeRequest.uuid,
        updated_by_id: req.user.ad_logon_name,
        comment: `Change Request created by ${req.user.ad_logon_name}`,
      });
    }
    after.getAuditTrailRecords(before, req.user, audit_trail.uuid);
    if (!changeRequest.former_cr_id) {
      Email.create({
        to_email: changeRequest.process_expert_user.dataValues.label,
        cc: [
          changeRequest.change_created_by.dataValues.label,
          changeRequest.change_business_process
            .global_business_process_expert_user.dataValues.label,
          ...ccLabel,
        ].join(", "),
        subject: `CR Initated | Pending for Approval | ${
          changeRequest.request_code
        } | ${
          changeRequest.change_configuration_item
            ? changeRequest.change_configuration_item.dataValues.label
            : ""
        }`,
        status: "CR Initated | Pending for Approval",
        audit_trail_id: audit_trail.uuid,
      });
    }

    if (changeRequest.former_cr_id) {
      let maildata = {};
      let emailData = {
        request_code: changeRequest.request_code,
        business_process:
          changeRequest.change_business_process.dataValues.label,
        technical_process:
          changeRequest.change_technical_process.dataValues.label,
        config_item: changeRequest.change_configuration_item
          ? changeRequest.change_configuration_item.dataValues.label
          : "",
        scope: changeRequest.change_location.dataValues.label,
        short_desc: changeRequest.short_description,
        action: `New request has been raised by ${
          changeRequest.change_created_by.dataValues.label
        } ${
          changeRequest.change_configuration_item
            ? "for " + changeRequest.change_configuration_item.dataValues.label
            : ""
        }`,
        next_action:
          "Review and approve or reject the initiated Change Request",
      };
      let url = `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changeRequest.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${changeRequest.request_code}`;
      maildata.subject = `CR Initated | ${after.change_status.label} ${
        !after.change_status.label == "Change Closed" ? "Pending" : ""
      } | ${changeRequest.request_code} | ${
        after.change_configuration_item.label
      }`;
      await approveRecipients(after, maildata);

      emailData.action = `CR Initated by ${req.user.ad_logon_name}.`;
      emailData.next_action =
        nextActionText[changeRequest.change_status.dataValues.order] || "-";
      emailData.status = before.change_status.label;
      maildata.html = getHTML(emailData, url);
      maildata.status = "CR Initated";

      sendMail({
        to:
          maildata.to && Array.isArray(maildata.to)
            ? maildata.to.map((user) => user.email)
            : maildata.to && maildata.to.email,
        cc: Array.isArray(maildata.cc)
          ? maildata.cc && [...maildata.cc.map((user) => user.email), ...cc]
          : maildata.cc && [maildata.cc.email, ...cc],

        html: maildata.html,
        subject: maildata.subject,
      });

      await Email.create({
        to_email:
          maildata.to && maildata.to.length > 0 && Array.isArray(maildata.to)
            ? maildata.to.map((item) => item.label).join(", ")
            : maildata.to && maildata.to.label,
        cc:
          maildata.cc && maildata.cc.length > 0 && Array.isArray(maildata.to)
            ? [maildata.cc.map((item) => item.label), ...ccLabel].join(", ")
            : maildata.cc && [maildata.cc.label, ...ccLabel].join(", "),

        subject: maildata.subject,
        status: maildata.status,
        audit_trail_id: audit_trail.uuid,
      });

      const forMerCrGroups = await Groups.findOne({
        attributes: [],
        where: {
          group_name: "Fast Incident CR",
        },
        include: [
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });
      const former_cr_mail_to = forMerCrGroups?.users?.map(
        (user) => user.dataValues.email
      );
      const former_cr_smail_subject = `CR Initated from an Incident Caused by a Former CR | Pending for Approval | ${changeRequest.request_code}`;
      sendMail({
        to: former_cr_mail_to,
        // cc:
        //   changeRequest.change_location.dataValues.label === "Global" &&
        //   changeRequest.process_expert_user.email !==
        //     changeRequest.change_business_process
        //       .global_business_process_expert_user.dataValues.email
        //     ? [
        //         changeRequest.change_created_by.email,
        //         changeRequest.change_business_process
        //           .global_business_process_expert_user.dataValues.email,
        //       ]
        //     : [changeRequest.change_created_by.email],
        // cc: [
        //   changeRequest.change_created_by.email,
        //   changeRequest.change_business_process
        //     .global_business_process_expert_user.dataValues.email,
        //   ...cc,
        // ],
        subject: former_cr_smail_subject,
        html: getHTML(emailData, url),
      });

      Email.create({
        to_email: former_cr_mail_to?.join(", "),
        // cc: [
        //   changeRequest.change_created_by.dataValues.label,
        //   changeRequest.change_business_process
        //     .global_business_process_expert_user.dataValues.label,
        //   ...ccLabel,
        // ].join(", "),
        subject: former_cr_smail_subject,
        status: "CR Initated | Pending for Approval",
        audit_trail_id: audit_trail.uuid,
      });
    }

    if (req.body.request_code && req.body.foldersCreated) {
      await ApprovalLogs.update(
        {
          t_status_id: changeRequest.t_status_id,
        },
        {
          where: {
            t_change_request_id: changeRequest.uuid,
            action_type: "Initiation",
          },
        }
      );
      await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
      console.log("SharePoint Connected...".magenta.inverse.bold.underline);
      await sp.getWebEndpoint();
      const URS_Docs = await sp.getContents(
        `${process.env.SP_DIR_PATH}/${changeRequest.request_code}/URS`
      );

      const data = getFormattedFileData(URS_Docs);
      var UrsDocs = [];
      if (data && !data.length ? data.name : data && data.length > 0) {
        for (let i = 0; i < data.length; i++) {
          const elm = data[i];
          var fileInfos = await sp.getFileInformation(
            `/${process.env.SP_URL.split("/")[3]}/${
              process.env.SP_URL.split("/")[4]
            }${process.env.SP_DIR_PATH}/${changeRequest.request_code}/URS/${
              elm.name
            }`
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

      documents_uploaded = {
        "URS Documents": UrsDocs.length > 0 && UrsDocs,
      };

      await AuditTrailRecord.create({
        audit_trail_id: audit_trail.uuid,
        documents_uploaded: JSON.stringify(documents_uploaded),
      });
    }

    res.status(201).json({
      success: true,
      msg: "Change request created successfully",
      data: changeRequest,
    });
  } catch (error) {
    console.log(error);
    await ChangeRequests.destroy({
      where: {
        id: changeRequest.id,
      },
    });
    await sequelize.query(
      `DBCC CHECKIDENT('t_change_requests', RESEED, ${+changeRequest.id - 1})`
    );
    return res.status(503).json({
      success: false,
      msg: "Sharepoint Folder Creation Error!",
    });
  }
});
///////Update change request///
exports.updateChangeRequest = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  if (req.body.comment && req.body.comment.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Comment should be at least 6 characters long`,
    });
  }

  if (req.body.short_description && req.body.short_description.length > 150) {
    return res.status(400).json({
      success: false,
      msg: `Short Description is too long. Expected: 150 characters max, Given: ${req.body.short_description.length}`,
    });
  }

  if (req.body.short_description && req.body.short_description.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Short Description should be at least 6 characters long`,
    });
  }
  if (req.body.description && req.body.description.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Description should be at least 6 characters long`,
    });
  }

  const changerequest = await ChangeRequests.findOne({
    where: {
      [Op.or]: [
        {
          request_code: uuid,
        },
        { uuid },
      ],
    },
    include: this.include,
  });
  if (!changerequest) {
    return res.status(404).json({
      success: false,
      msg: `There is no change request for this request code ${uuid}`,
    });
  }

  const before = new AuditTrailClass(JSON.parse(JSON.stringify(changerequest)));

  req.body.updated_by = req.user.uuid;
  if (req.body.former_cr_id && typeof req.body.former_cr_id === "object") {
    req.body.former_cr_id = req.body.former_cr_id.value;
  }
  let status;
  if (
    req.body.t_status_id !== null &&
    typeof req.body.t_status_id !== "undefined" &&
    req.body.t_status_id !== ""
  ) {
    status = await Statuses.findOne({
      where: { order: req.body.t_status_id },
    });

    if (!status) {
      return res.status(404).json({
        success: false,
        msg: `There is no statuses as ${t_status_id}`,
      });
    }
    req.body.t_status_id = status.uuid;
  }

  await ChangeRequests.update(
    { ...req.body },
    {
      where: {
        [Op.or]: [
          {
            request_code: uuid,
          },
          { uuid },
        ],
      },
      returning: true,
      plain: true,
    }
  );

  const changeRequest = await ChangeRequests.findOne({
    where: {
      [Op.or]: [
        {
          request_code: uuid,
        },
        { uuid },
      ],
    },
    include: this.include,
  });

  res.status(202).json({
    success: true,
    data: changeRequest,
    msg: "Change Request updated successfully",
  });
  const after = new AuditTrailClass(JSON.parse(JSON.stringify(changeRequest)));

  const url = `${
    process.env.FRONTEND_BASE_URL
  }/requests/${after.change_status.label
    .replace(/ /g, "-")
    .toLowerCase()}/${uuid}`;

  const audit_trail = await AuditTrail.create({
    is_created: false,
    change_id: changeRequest.uuid,
    updated_by_id: req.user.ad_logon_name,
    comment: req.body.comment,
  });
  after.getAuditTrailRecords(before, req.user, audit_trail.uuid);

  let emailData = {
    request_code: changeRequest.request_code,
    business_process: changeRequest.change_business_process.dataValues.label,
    technical_process: changeRequest.change_technical_process.dataValues.label,
    config_item: changeRequest.change_configuration_item
      ? changeRequest.change_configuration_item.dataValues.label
      : "",
    scope: changeRequest.change_location.dataValues.label,
    short_desc: changeRequest.short_description,
    action: `-`,
    next_action: "-",
    status: changeRequest.change_status.dataValues.label,
  };

  if (req.body.is_rework) {
    let comment = req.body.comment;
    emailData.action = `${req.user.ad_logon_name} has Requested for Rework Change request to ${changeRequest?.change_created_by?.dataValues?.label}`;
    emailData.next_action =
      nextActionText[changeRequest.change_status.dataValues.order] || "-";

    const { cc, ccLabel } = await getDelgatedUsers([
      changeRequest?.change_created_by?.dataValues.email,
      req.user.email,
    ]);
    sendMail({
      to: changeRequest?.change_created_by?.dataValues.email,
      cc: [req.user.email, ...cc],
      html: getHTML(emailData, `${url}`),
      subject: `Change Request Rework | ${uuid} | ${after.change_configuration_item.label} | ${after.change_status.label} Stage `,
    });

    await AuditTrail.update({ comment }, { where: { uuid: audit_trail.uuid } });
    await Email.create({
      to_email: changeRequest?.change_created_by?.dataValues.label,
      cc: [req.user.ad_logon_name, ...ccLabel].join(", "),
      subject: `Change Request Re-assigned | ${uuid} | ${after.change_configuration_item.label} | ${after.change_status.label} Stage `,
      status: "Re-assigned",
      audit_trail_id: audit_trail.uuid,
    });
  }

  if (req.body.t_assign_group_id) {
    let comment = `${req.user.ad_logon_name} has Re-assigned Change request to group ${changeRequest?.assigned_group?.dataValues?.label}`;
    emailData.action = `${req.user.ad_logon_name} has Re-assigned Change request to group ${changeRequest?.assigned_group?.dataValues?.label}`;
    emailData.next_action =
      nextActionText[changeRequest.change_status.dataValues.order] || "-";
    const { cc, ccLabel } = await getDelgatedUsers([
      changeRequest?.assigned_group.users.map((user) => user.email),
      req.user.email,
    ]);
    sendMail({
      to: changeRequest?.assigned_group.users.map((user) => user.email),
      cc: [req.user.email, ...cc],
      html: getHTML(emailData, `${url}`),
      subject: `Change Request Re-assigned | ${uuid} | ${after.change_configuration_item.label} | ${after.change_status.label} Stage `,
    });

    await AuditTrail.update({ comment }, { where: { uuid: audit_trail.uuid } });
    await Email.create({
      to_email: changeRequest?.assigned_group.users
        .map((item) => item.ad_logon_name)
        .join(", "),
      cc: [req.user.ad_logon_name, ...ccLabel].join(", "),
      subject: `Change Request Re-assigned | ${uuid} | ${after.change_configuration_item.label} | ${after.change_status.label} Stage `,
      status: "Re-assigned",
      audit_trail_id: audit_trail.uuid,
    });
  }
  // if change is completly closed then send this mail
  if (changeRequest.is_rejected) {
    emailData.action = `Change request has been terminated by ${req.user.ad_logon_name}.`;
    emailData.next_action = "-";
    emailData.rejection_comment = req.body.comment;
    const { cc, ccLabel } = await getDelgatedUsers(
      after.change_created_by.email
    );
    sendMail({
      to: after.change_created_by.email,
      cc: cc,
      subject: `Change Request Terminated ${uuid} | ${after.change_configuration_item.label}`,
      html: getHTML(emailData, url),
    });
    await Email.create({
      to_email: after.change_created_by.label,
      cc: ccLabel.join(", "),
      subject: `Change Request Terminated ${uuid} | ${after.change_configuration_item.label}`,
      status: "Change Request Terminated",
      audit_trail_id: audit_trail.uuid,
    });
    return await AuditTrailRecord.create({
      field: "Status",
      before: before.change_status ? before.change_status.label : "-",
      after: "Change Terminated",
      audit_trail_id: audit_trail.uuid,
    });
  }

  let maildata = {};
  if (
    before.change_status.value !== after.change_status.value ||
    req.body.same_step_rejection ||
    req.body.sendForApproval
  ) {
    if (req.body.sendForApproval) {
      maildata = {
        to: after.process_expert_user,
        subject: `CR Updated | Pending for Approval | ${changeRequest.request_code}`,
        status: "Submited",
        html: getHTML(
          {
            request_code: changeRequest.request_code,
            business_process:
              changeRequest.change_business_process.dataValues.label,
            technical_process:
              changeRequest.change_technical_process.dataValues.label,
            config_item: changeRequest.change_configuration_item
              ? changeRequest.change_configuration_item.dataValues.label
              : "",
            scope: changeRequest.change_location.dataValues.label,
            short_desc: changeRequest.short_description,
            action: `The change request has been updated by ${
              changeRequest.change_created_by.dataValues.label
            } ${
              changeRequest.change_configuration_item
                ? "for " +
                  changeRequest.change_configuration_item.dataValues.label
                : ""
            }`,
            next_action:
              nextActionText[changeRequest.change_status.dataValues.order] ||
              "-",
          },
          `${
            process.env.FRONTEND_BASE_URL
          }/requests/${changeRequest.change_status.dataValues.label
            .replace(/ /g, "-")
            .toLowerCase()}/${changeRequest.request_code}`
        ),
      };
    } else if (
      after.change_status.order > before.change_status.order
      //if chnage is aproved and moved to next step
    ) {
      maildata.subject = `${before.change_status.label} Approved | ${
        after.change_status.label
      } ${
        !after.change_status.label == "Change Closed" ? "Pending" : ""
      } | ${uuid} | ${after.change_configuration_item.label}`;
      await approveRecipients(after, maildata);

      emailData.action = `${before.change_status.label} has been approved by ${req.user.ad_logon_name}.`;
      emailData.next_action =
        nextActionText[changeRequest.change_status.dataValues.order] || "-";
      emailData.status = before.change_status.label;
      maildata.html = getHTML(emailData, url);
      maildata.status = "Approved";

      if ([1, 1.1, 6].includes(before.change_status.order)) {
        // create audit trails of business case
        console.log("idhar aaya 1\n");
        createBuisnessCaseAuditTrail({
          cr_id: changeRequest.uuid,
          order: before.change_status.order,
          auditTrailId: audit_trail.uuid,
        });
      }
    } else if (
      after.change_status.order < before.change_status.order ||
      req.body.same_step_rejection
    ) {
      //if change is rejected and demotivated form a step or  if change is rejected on same step
      maildata.subject = `${before.change_status.label} Rejected for ${uuid} | Review ${after.change_status.label} | ${after.change_configuration_item.label}`;

      await rejectRecipients(after, maildata, uuid);

      const businessChangeCase = {
        cr_id: changeRequest.uuid,
        ad_logon_name: req.user.ad_logon_name,
        order: req.body.order,
      };
      // await deleteChangeBusinessCase(businessChangeCase);
      maildata.status = "Reject";

      emailData.action = `${before.change_status.label} has been rejected by ${req.user.ad_logon_name}.`;
      emailData.next_action =
        rejectActionText[changeRequest.change_status.dataValues.order] || "-";
      emailData.status = before.change_status.label;
      emailData.rejection_comment = req.body.comment;
      maildata.html = getHTML(emailData, url);
      // if (
      //   after.change_status.order === 1 ||
      //   after.change_status.order === 2 ||
      //   after.change_status.order === 3
      // ) {
      //   const changerequest = await ChangeRequests.findOne({
      //     where: {
      //       request_code: uuid,
      //     },
      //   });
      //   changerequest.next_action_user = after.change_created_by.value;
      //   await changerequest.save();
      // }
      rejectNextActionUser(changeRequest);
      await changeRequest.save();
      // resetFolder[after.change_status.order](
      //   changerequest.uuid,
      //   changerequest.request_code,
      //   after
      // );
    }

    const { cc, ccLabel } = await getDelgatedUsers([
      ...(maildata.to
        ? Array.isArray(maildata.to)
          ? maildata.to.map((user) => user.email)
          : [maildata.to.email]
        : []),
      ...(maildata.cc
        ? Array.isArray(maildata.cc)
          ? [...maildata.cc.map((user) => user.email)]
          : [maildata.cc.email]
        : []),
    ]);
    sendMail({
      to:
        maildata.to && Array.isArray(maildata.to)
          ? maildata.to.map((user) => user.email)
          : maildata.to && maildata.to.email,
      cc: Array.isArray(maildata.cc)
        ? maildata.cc && [...maildata.cc.map((user) => user.email), ...cc]
        : maildata.cc && [maildata.cc.email, ...cc],

      html: maildata.html,
      subject: maildata.subject,
    });

    await Email.create({
      to_email:
        maildata.to && maildata.to.length > 0 && Array.isArray(maildata.to)
          ? maildata.to.map((item) => item.label).join(", ")
          : maildata.to && maildata.to.label,
      cc:
        maildata.cc && maildata.cc.length > 0 && Array.isArray(maildata.to)
          ? [maildata.cc.map((item) => item.label), ...ccLabel].join(", ")
          : maildata.cc && [maildata.cc.label, ...ccLabel].join(", "),

      subject: maildata.subject,
      status: after.is_rejected ? "Rejected" : maildata.status,
      audit_trail_id: audit_trail.uuid,
    });
  }
  if (before.change_created_by.label != after.change_created_by.label) {
    emailData.action = `${req.user.ad_logon_name} has Re-assigned Change request to ${after.change_created_by.label}.`;
    emailData.next_action =
      nextActionText[changeRequest.change_status.dataValues.order] || "-";

    sendMailOnAssignToChange(
      before.change_created_by,
      after.change_created_by,
      emailData,
      url,
      audit_trail.uuid
    );
  } else if (
    before.it_reponsible_user.label != after.it_reponsible_user.label
  ) {
    emailData.action = `${req.user.ad_logon_name} has Re-assigned Change request to ${after.it_reponsible_user.label}.`;
    emailData.next_action =
      nextActionText[changeRequest.change_status.dataValues.order] || "-";
    sendMailOnAssignToChange(
      before.it_reponsible_user,
      after.it_reponsible_user,
      emailData,
      url,
      audit_trail.uuid
    );
  } else if (
    before.process_expert_user.label != after.process_expert_user.label
  ) {
    emailData.action = `${req.user.ad_logon_name} has Re-assigned Change request to ${after.process_expert_user.label}.`;
    emailData.next_action =
      nextActionTextForReassign[changeRequest.change_status.dataValues.order] ||
      "-";
    sendMailOnAssignToChange(
      before.process_expert_user,
      after.process_expert_user,
      emailData,
      url,
      audit_trail.uuid
    );
  }
});

//////Change Created by Process Expert///
exports.getAwaitingForMyApproval = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);

  const changeStatus = [];
  if (false && (req.user.is_Admin || req.user?.is_AssignToAdmin)) {
    const changerequests = await ChangeRequests.findAndCountAll({
      ...query,
      distinct: true,
      where: {
        active: true,
        is_rejected: false,
        ...queryBuilder(req.query.query, query.filters),
        "$[ApprovalLogs].[created_at]$": literal(
          `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
        ),
        "$[ApprovalLogs].[action_type]$": "Initiation"
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          attributes: ["uuid"],
          // where: {
          //   action_type: "Initiation",
          // },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      order: [["created_at", "DESC"]],
    });

    return res.json({
      success: true,
      data: changerequests.rows,
      total: changerequests.count,
    });
  }
  let next_action_user_query = [req.user.uuid];

  if (req.user.delegatedToMe && req.user.delegatedToMe.length) {
    req.user.delegatedToMe.forEach((item) =>
      next_action_user_query.push(item.from_user_id)
    );
  }

  var user_business_process_role_ids = [];
  if (req.user.buisnessProcessRoles) {
    user_business_process_role_ids = req.user.buisnessProcessRoles.map(
      (item) => item.dataValues.value
    );
  }

  if (user_business_process_role_ids.length) {
    changeStatus.push(1.1);
  }
  if (req.user.is_Quality_Management) {
    changeStatus.push(4);
  }
  if (req.user.is_Change_Review_Board) {
    changeStatus.push(6);
  }
  if (req.user.is_Dedicated_Authorizer) {
    changeStatus.push(11);
  }
  if (req.user.is_IT_Compliance) {
    changeStatus.push(12);
  }
  if (req.user.is_Code_Reviewer) {
    changeStatus.push(7.1);
  }

  var cab_query = `([change_status].[order] <> 1.1 OR ([change_status].[order] = 1.1 AND [change_business_process->fk_business_process_role_id].[uuid] IN ('${user_business_process_role_ids.join(
    "','"
  )}')))`;
  var crb_query = `([change_status].[order] <> 6 OR ([change_status].[order] = 6 AND (CASE WHEN 'Change Review Board' IN ('${req?.user?.user_groups
    ?.map((item) => item.user_role?.dataValues?.label)
    .join("','")}') THEN 1 ELSE 0 END) = 1))`;
  let changerequests = await ChangeRequests.findAndCountAll({
    ...query,
    attributes: [
      ...this.defaultAttributesForChangeRequest,
      [
        literal(
          `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
        ),
        "gxp_status",
      ],
    ],
    distinct: true,
    where: {
      active: true,
      is_rejected: false,
      [Op.and]: [
        {
          [Op.or]: {
            "next_action_user": {
              [Op.or]: next_action_user_query,
            },
            "$change_status.order$": {
              [Op.or]: changeStatus,
            },
            "t_assign_group_id": {
              [Op.in]: req.user.assign_groups?.map((item) => item.uuid),
            },
          },
        },
        { ...queryBuilder(req.query.query, query.filters) },
        {
          "$[ApprovalLogs].[created_at]$": literal(
            `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
          ),
          "$[ApprovalLogs].[action_type]$": "Initiation"
        },
        user_business_process_role_ids.length &&
          !changeStatus.includes(6) &&
          literal(cab_query),
        !user_business_process_role_ids.length &&
          changeStatus.includes(6) &&
          literal(crb_query),
        user_business_process_role_ids.length &&
          changeStatus.includes(6) &&
          literal(`(${cab_query} AND ${crb_query})`),
        literal(
          `( SELECT
              al.action_type 
              FROM
                t_approval_logs AS al 
              WHERE
                al.t_change_request_id = ChangeRequests.uuid 
              ORDER BY
              al.id DESC OFFSET ( CASE [change_status].[order] WHEN 1.1 THEN 1 WHEN 6 THEN 2 ELSE 0 END ) ROWS FETCH NEXT 1 ROWS ONLY 
            ) IN ( 'Submited', 'Initiation' )`
        ),
      ],
    },
    subQuery: false,
    order: order ? order : [["created_at", "DESC"]],
    include: [
      ...this.include,
      {
        model: ApprovalLogs,
        attributes: ["uuid"],
        // where: {
        //   action_type: "Initiation",
        // },
        include: {
          model: User,
          attributes: ["ad_logon_name"],
        },
      },
    ],
    group: [...this.group],
  });
  return res.status(200).json({
    success: true,
    data: changerequests.rows,
    total: Array.isArray(changerequests.count)
      ? changerequests.count.length
      : changerequests.count,
  });
});
/////User change request////
exports.getUsersChangeRequest = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);
  let next_action_user_query = [req.user.uuid];
  if (req.user.delegatedToMe && req.user.delegatedToMe.length) {
    req.user.delegatedToMe.forEach((item) =>
      next_action_user_query.push(item.from_user_id)
    );
  }
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      logging: true,
      where: {
        [Op.and]: [
          {
            active: true,
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
            // created_by: req.user.uuid,
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          required: true,
          attributes: ["uuid"],
          where: {
            // action_type: "Initiation",
            // [Op.or]: {
            //     created_by: req.user.uuid,
            //     approval_user_id: req.user.uuid,
            //     // assigned_to_user_id: req.user.uuid,
            //     requester_id: req.user.uuid,
            //     on_behalf_of_user_id: req.user.uuid,
            // },
            [Op.or]: [
              {
                created_by: next_action_user_query,
                on_behalf_of_user_id: {
                  [Op.is]: null,
                },
              },
              {
                created_by: {
                  [Op.notIn]: next_action_user_query,
                },
                on_behalf_of_user_id: next_action_user_query,
              },
            ],
          },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});

exports.getMyRequest = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);
  console.log(query.filters);
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,

      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        [Op.and]: [
          {
            active: true,
            // created_by: req.user.uuid
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          required: true,
          //   attributes: ["uuid"],
          where: {
            // action_type: "Initiation",
            [Op.or]: {
              created_by: req.user.uuid,
              approval_user_id: req.user.uuid,
            },
          },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});

exports.getIsParkedRequest = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);
  console.log(query.filters);
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,

      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        [Op.and]: [
          {
            is_parked: true,
            // created_by: req.user.uuid
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          required: true,
          //   attributes: ["uuid"],
          // where: {
          //   action_type: "Hold",
          //   [Op.or]: {
          //     created_by: req.user.uuid,
          //     approval_user_id: req.user.uuid,
          //   },
          // },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});

exports.getAssignedToMeRequests = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);
  let next_action_user_query = [req.user.uuid];
  if (req.user.delegatedToMe && req.user.delegatedToMe.length) {
    req.user.delegatedToMe.forEach((item) =>
      next_action_user_query.push(item.from_user_id)
    );
  }
  const changeStatus = [];
  if (req.user.is_Quality_Management) {
    changeStatus.push(4);
  }
  if (req.user.is_Change_Review_Board) {
    changeStatus.push(6);
  }
  if (req.user.is_Dedicated_Authorizer) {
    changeStatus.push(11);
  }
  if (req.user.is_IT_Compliance) {
    changeStatus.push(12);
  }
  if (req.user.is_Code_Reviewer) {
    changeStatus.push(7.1);
  }

  let changeApprovalFilters = {};

  if (req.user.buisnessProcessRoles.length) {
    const buisnessProcessRoles = req.user.buisnessProcessRoles.map(
      (item) => item.dataValues.value
    );
    changeApprovalFilters = {
      "$change_business_process->fk_business_process_role_id.uuid$": {
        [Op.in]: buisnessProcessRoles,
      },
      "$change_status.order$": 1.1,
    };
  }

  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        active: true,
        [Op.or]: [
          {is_parked: false},
          {is_parked: 0},
          {is_parked: null},
        ],
        is_rejected: false,
        [Op.and]: [
          { ...queryBuilder(req.query.query, query.filters) },
          {
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          },
          {
            [Op.or]: {
              "next_action_user": {
                [Op.or]: next_action_user_query,
              },
              "$change_status.order$": {
                [Op.or]: changeStatus,
              },
              [Op.and]: {
                ...changeApprovalFilters,
              },
              "t_assign_group_id": {
                [Op.in]: req?.user?.assign_groups?.map((item) => item.uuid),
              },
            },
          },
        ],
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          //   attributes: ["uuid"],
          required: false,
          // where: {
          //   action_type: "Initiation",
          //   // t_status_id: literal(
          //   //   "ApprovalLogs.t_status_id = ChangeRequests.t_status_id"
          //   // ),
          //   // assigned_to_user_id: req.user.uuid,
          // },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});

// get my closed change requests
exports.getMyClosedChangeRequest = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  if (false && (req.user.is_Admin || query.all || req.user?.is_AssignToAdmin)) {
    return await GenericMethods.GetAllData(
      ChangeRequests,
      {
        ...query,
        where: {
          active: true,
          [Op.and]: [
            {
              [Op.or]: {
                "$change_status.order$": 15,
                "is_rejected": true,
              },
            },
            { ...queryBuilder(req.query.query, query.filters) },
            {
              "$[ApprovalLogs].[created_at]$": literal(
                `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
              ),
              "$[ApprovalLogs].[action_type]$": "Initiation"
            }
          ],
        },
        subQuery: false,
        include: [
          ...this.include,
          {
            model: ApprovalLogs,
            // attributes: ["uuid"],
            // where: {
            //   action_type: "Initiation",
            // },
            include: {
              model: User,
              attributes: ["ad_logon_name"],
            },
          },
        ],
      },
      res
    );
  }
  let order = getOrder(query);
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        active: true,
        [Op.and]: [
          {
            [Op.and]: {
              "$change_status.order$": 15,
              "is_rejected": false,
              "$[ApprovalLogs].[created_at]$": literal(
                `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
              ),
              "$[ApprovalLogs].[action_type]$": "Initiation"
            },
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
        // created_by: req.user.uuid,
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          //   attributes: ["uuid"],
          // where: {
          //   action_type: "Initiation",
          // },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});
// get former crs
exports.getFormerChanges = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      query: {},
      where: {
        "active": true,
        "$change_status.order$": 15,
        "is_rejected": false,
        "active": true,
        "updated_at": literal(
          `[ChangeRequests].[updated_at] >= GETDATE() - 90`
        ),
      },
      subQuery: false,
      include: [
        {
          model: Statuses,
          as: "change_status",
          attributes: [["status_name", "label"], ["uuid", "value"], "order"],
        },
      ],
    },
    res
  );
});
// get change requests i have worked on
exports.getChangesIHaveWorkedOn = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (!query.all) {
    query.limit = parseInt(query.limit, 10) || 10;
    let page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (page - 1);
  }
  let order = getOrder(query);
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        [Op.and]: [
          {...queryBuilder(req.query.query, query.filters)},
          {
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          }
        ]
      },

      subQuery: false,
      //   attributes: {
      //   exclude: [
      //         "it_reponsible_user_id",
      //         "t_business_process_id",
      //         "t_business_process_id",
      //     ],
      //   },
      order: [["created_at", "DESC"]],
      distinct: true,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          as: "ApprovalLogs",
          // where: {
          //   action_type: "Initiation",
          // },
          requried: false,
          include: {
            model: User,
            requried: false,
            attributes: ["ad_logon_name"],
          },
        },
        {
          model: ApprovalLogs,
          required: true,
          as: "ApprovalLogs2",
          attributes: [],
          where: {
            [Op.or]: {
              created_by: req.user.uuid,
              approval_user_id: req.user.uuid,
            },
          },
        },
      ],
      group: [...this.group],
      order: [["created_at", "DESC"]],
    },
    res,
    order
  );
});
//get all active crs
exports.getAllActiveChangeRequests = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  if (
    false &&
    (req.user.is_Admin || query.all === "all" || req.user?.is_AssignToAdmin)
  ) {
    return await GenericMethods.GetAllData(
      ChangeRequests,
      {
        ...query,
        where: {
          active: true,
          is_rejected: false,
          ...queryBuilder(req.query.query, query.filters),
        },
        subQuery: false,
        include: [
          ...this.include,
          {
            required: false,
            model: ApprovalLogs,
            // attributes: ["uuid"],
            where: {
              action_type: "Initiation",
            },
            include: {
              model: User,
              attributes: ["ad_logon_name"],
            },
          },
        ],
      },
      res
    );
  }
  let order = getOrder(query);
  let subQuery = req.query.query ? false : false;
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      where: {
        [Op.and]: [
          {
            "active": true,
            "is_rejected": false,
            "$[change_status].[order]$": {
              [Op.ne]: 15,
            },
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
      },
      include: [
        {
          model: ApprovalLogs,
          // where: {
          //   action_type: "Initiation",
          //   created_at: literal(
          //       `[ApprovalLogs].[created_at] <= [ChangeRequests].[created_at]`
          //     )
          // },
          requried: false,
          include: {
            model: User,
            requried: false,
            attributes: ["ad_logon_name"],
          },
        },
        ...this.include,
      ],
      group: [...this.group],
      subQuery,
    },
    res,
    order
  );
});
/////change request Count
exports.getChangeRequestCount = expressAsyncHandler(async (req, res) => {
  let total,
    awaiting,
    closed,
    assignedToMe,
    allActive,
    myRequest = 0;
  //   total = await ChangeRequests.count({});

  if (false && (req.user.is_Admin || req.user?.is_AssignToAdmin)) {
    awaiting = await ChangeRequests.count({
      where: {
        active: true,
        is_rejected: false,
      },
    });
    closed = await ChangeRequests.count({
      where: {
        "active": true,
        "$change_status.order$": 15,
      },
      include: [
        {
          model: Statuses,
          as: "change_status",
          attributes: ["order"],
        },
      ],
    });
    myRequest = await ChangeRequests.count({
      where: {
        created_by: req.user.uuid,
      },
    });

    return res.json({
      success: true,
      all: total,
      awaitingforapproval: awaiting,
      raisedbyme: myRequest,
      closechange: closed,
    });
  } else {
    let changeStatus = [];
    let next_action_user_query = [req.user.uuid];
    if (req.user.delegatedToMe && req.user.delegatedToMe.length) {
      req.user.delegatedToMe.forEach((item) =>
        next_action_user_query.push(item.from_user_id)
      );
    }

    if (req.user.buisnessProcessRoles) {
      user_business_process_role_ids = req.user.buisnessProcessRoles.map(
        (item) => item.dataValues.value
      );
    }


    if (req.user.is_Quality_Management) {
      changeStatus.push(4);
    }
    if (req.user.is_Change_Review_Board) {
      changeStatus.push(6);
    }
    if (req.user.is_Dedicated_Authorizer) {
      changeStatus.push(11);
    }
    if (req.user.is_IT_Compliance) {
      changeStatus.push(12);
    }
    if (req.user.is_Code_Reviewer) {
      changeStatus.push(7.1);
    }

    let changeApprovalFilters = {};

    if (req.user.buisnessProcessRoles.length) {
      const buisnessProcessRoles = req.user.buisnessProcessRoles.map(
        (item) => item.dataValues.value
      );
      changeApprovalFilters = {
        "$change_business_process->fk_business_process_role_id.uuid$": {
          [Op.in]: buisnessProcessRoles,
        },
        "$change_status.order$": 1.1,
      };
    }

    var cab_query = `([change_status].[order] <> 1.1 OR ([change_status].[order] = 1.1 AND [change_business_process->fk_business_process_role_id].[uuid] IN ('${user_business_process_role_ids.join(
      "','"
    )}')))`;
    var crb_query = `([change_status].[order] <> 6 OR ([change_status].[order] = 6 AND (CASE WHEN 'Change Review Board' IN ('${req?.user?.user_groups
      ?.map((item) => item.user_role?.dataValues?.label)
      .join("','")}') THEN 1 ELSE 0 END) = 1))`;

    
    myRequest = await ChangeRequests.findAndCountAll({
      distinct: true,
      where: { active: true },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          required: true,
          //   attributes: ["uuid"],
          where: {
            action_type: "Initiation",
            // [Op.or]: {
            //     created_by: req.user.uuid,
            //     approval_user_id: req.user.uuid,
            //     // assigned_to_user_id: req.user.uuid,
            //     requester_id: req.user.uuid,
            //     on_behalf_of_user_id: req.user.uuid,
            // }
            [Op.or]: [
              {
                created_by: next_action_user_query,
                on_behalf_of_user_id: {
                  [Op.is]: null,
                },
              },
              {
                created_by: {
                  [Op.notIn]: next_action_user_query,
                },
                on_behalf_of_user_id: next_action_user_query,
              },
            ],
          },
        },
      ],
    });
    allActive = await ChangeRequests.findAndCountAll({
      distinct: true,
      where: {
        "active": true,
        "is_rejected": false,
        "$[change_status].[order]$": {
          [Op.ne]: 15,
        },
      },
      include: [
        {
          model: Statuses,
          as: "change_status",
          attributes: [["status_name", "label"], ["uuid", "value"], "order"],
        },
      ],
    });
    assignedToMe = await ChangeRequests.findAndCountAll({
      distinct: true,
      where: {
        active: true,
        is_rejected: false,
        [Op.or]: [
          {is_parked: false},
          {is_parked: 0},
          {is_parked: null},
        ],
        [Op.and]: [
          {
            [Op.or]: {
              "next_action_user": {
                [Op.or]: next_action_user_query,
              },
              "$change_status.order$": {
                [Op.or]: changeStatus,
              },
              [Op.and]: {
                ...changeApprovalFilters,
              },
              "t_assign_group_id": {
                [Op.in]: req?.user?.assign_groups?.map((item) => item.uuid),
              },
            },
          },
        ],
      },
      subQuery: false,

      include: [
        {
          model: ApprovalLogs,
          //   attributes: ["uuid"],
          required: false,
          where: {
            action_type: "Assigned",
            t_status_id: literal(
              "ApprovalLogs.t_status_id = ChangeRequests.t_status_id"
            ),
            assigned_to_user_id: next_action_user_query,
          },
        },
        {
          model: Statuses,
          as: "change_status",
          attributes: ["order"],
        },
        {
          model: BusinessProcess,
          as: "change_business_process",
          attributes: [["uuid", "value"]],
          include: [
            {
              model: BuisnessProcessRole,
              as: "fk_business_process_role_id",
              attributes: [
                ["role_name", "label"],
                ["uuid", "value"],
              ],
            },
          ],
        },
      ],
    });

    if (user_business_process_role_ids.length) {
      changeStatus.push(1.1);
    }

    awaiting = await ChangeRequests.findAndCountAll({
      where: {
        active: true,
        is_rejected: false,
        [Op.and]: [
          {
            [Op.or]: {
              "next_action_user": {
                [Op.or]: next_action_user_query,
              },
              "$change_status.order$": {
                [Op.or]: changeStatus,
              },
              "t_assign_group_id": {
                [Op.in]: req?.user?.assign_groups?.map((item) => item.uuid),
              },
            },
          },
          user_business_process_role_ids.length &&
            !changeStatus.includes(6) &&
            literal(cab_query),
          !user_business_process_role_ids.length &&
            changeStatus.includes(6) &&
            literal(crb_query),
          user_business_process_role_ids.length &&
            changeStatus.includes(6) &&
            literal(`(${cab_query} AND ${crb_query})`),
          literal(
            `( SELECT
                al.action_type 
                FROM
                  t_approval_logs AS al 
                WHERE
                  al.t_change_request_id = ChangeRequests.uuid 
                ORDER BY
                al.id DESC OFFSET ( CASE [change_status].[order] WHEN 1.1 THEN 1 WHEN 6 THEN 2 ELSE 0 END ) ROWS FETCH NEXT 1 ROWS ONLY 
              ) IN ( 'Submited', 'Initiation' )`
          ),
        ],
      },
      include: [
        ...this.include,
        {
          model: Statuses,
          as: "change_status",
          attributes: ["order"],
        },
      ],
      distinct: true,
    });
    // closed = await ChangeRequests.findAndCountAll({
    //   where: {
    //     "active": true,
    //     "$change_status.order$": 15,
    //     "created_by": req.user.uuid,
    //   },
    //   distinct: true,
    //   include: [
    //     {
    //       model: Statuses,
    //       as: "change_status",
    //       attributes: ["order"],
    //     },
    //   ],
    // });
    return res.json({
      success: true,
      //all: uniq([...awaiting.rows, ...myRequest.rows, ...closed.rows], "uuid").length,
      all: total,
      awaitingforapproval: awaiting.count,
      myRequest: myRequest.count,
      //   closechange: closed.count,
      allActive: allActive.count,
      assignedToMe: assignedToMe.count,
    });
  }
});

///Total Change Request
exports.getTotalRequest = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = getOrder(query);

  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [
        ...this.defaultAttributesForChangeRequest,
        [
          literal(
            `( CASE WHEN [change_status].[order] < 2 THEN NULL ELSE COUNT ( [GxpAnswers].[answer] ) END )`
          ),
          "gxp_status",
        ],
      ],
      logging: true,
      where: {
        [Op.and]: [
          {...queryBuilder(req.query.query, req.query.filters)},
          {
            "$[ApprovalLogs].[created_at]$": literal(
              `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
            ),
            "$[ApprovalLogs].[action_type]$": "Initiation"
          }
        ]
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          //   attributes: ["uuid"],
          required: false,
          where: {
            action_type: "Initiation",
          },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
      group: [...this.group],
    },
    res,
    order
  );
});

///Total Change Request with project
exports.getTotalRequestWithProject = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }

  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      where: {
        ...queryBuilder(req.query.query, query.filters),
        from_inc: "Project",
      },
      subQuery: false,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          //   attributes: ["uuid"],
          required: false,
          where: {
            action_type: "Initiation",
          },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
    },
    res
  );
});
const getDuration = (d1, d2) => {
  // Calculate the difference
  let duration = moment.duration(d2.diff(d1));

  // Extract days, hours, and minutes
  let days = duration.days();
  let hours = duration.hours();
  let minutes = duration.minutes();

  // Format the difference
  if (days > 0) {
    return `${days} days ${hours} hours ${minutes} minutes`;
  } else if (hours > 0) {
    return `${hours} hours ${minutes} minutes`;
  } else {
    return `${minutes} minutes`;
  }
};

///Total Change Request of CRB
exports.getTotalCRBRequests = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  let order = [["request_code", "DESC"]];
  if (query.order) {
    order = getOrder(query);
  }

  const functionalStatus = await Statuses.findOne({
    where: {
      order: 5,
    },
  });
  const crbStatus = await Statuses.findOne({
    where: {
      order: 6,
    },
  });

  const data = JSON.parse(
    JSON.stringify(
      await ChangeRequests.findAndCountAll({
        ...query,
        where: {
          "active": true,
          "is_rejected": false,
          ...queryBuilder(req.query.query, query.filters),
          "$change_status.order$": {
            [Op.gte]: 6,
          },
          "$[change_status].[order]$": {
            [Op.ne]: 15,
          },
          "$[ApprovalLogs].[created_at]$": literal(
            `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
          ),
          "$[ApprovalLogs].[action_type]$": "Initiation"
        },
        subQuery: false,
        // logging: true,
        include: [
          ...this.include,
          {
            model: ApprovalLogs,
            required: false,
            as: "end_log",
            on: {
              t_change_request_id: where(
                col("[ChangeRequests].[uuid]"),
                "=",
                col("[end_log].[t_change_request_id]")
              ),
              t_status_id: crbStatus.uuid,
              action_type: "Approved",
            },
          },
          {
            model: ApprovalLogs,
            required: true,
            as: "start_log",
            on: {
              t_change_request_id: where(
                col("[ChangeRequests].[uuid]"),
                "=",
                col("[start_log].[t_change_request_id]")
              ),
              t_status_id: functionalStatus.uuid,
              action_type: "Approved",
            },
          },
          {
            model: ApprovalLogs,
            required: false,
            // where: {
            //   action_type: "Initiation",
            // },
            include: {
              model: User,
              attributes: ["ad_logon_name"],
            },
          },
        ],

        distinct: true,
        order: order && order.length ? order : [["created_at", "DESC"]],
      })
    )
  );

  return res.status(200).json({
    success: true,
    data: data.rows.map((item) => {
      let date1 = moment(item?.start_log?.created_at);
      let date2 = item?.end_log ? moment(item?.end_log?.created_at) : null;
      return {
        ...item,
        start_log: date1.format("D MMM YYYY HH:MM"),
        end_log: `${
          item?.end_log ? date2.format("D MMM YYYY HH:MM") : "Present"
        }`,
      };
    }),
    total: Array.isArray(data.count) ? data.count.length : data.count,
  });
});

exports.getAllCancelledRequests = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }

  if (!req.user.is_IT_Compliance && !req.user.is_Admin) {
    return res.json({
      success: true,
      data: [],
      total: 0,
    });
  }
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      where: {
        is_rejected: true,
        updated_at: where(
        literal("CONVERT(DATE, [ChangeRequests].[updated_at])"),
          ">=",
          moment(new Date()).subtract(1, "month").format("YYYY-MM-DD")
        ),
        "$[ApprovalLogs].[created_at]$": literal(
          `[ApprovalLogs].[created_at] = (SELECT MAX(t_approval_logs.created_at) FROM t_approval_logs WHERE t_approval_logs.t_change_request_id = [ChangeRequests].[uuid] AND t_approval_logs.action_type = N'Initiation')`
        ),
        "$[ApprovalLogs].[action_type]$": "Initiation"
      },
      subQuery: false,
      logging: true,
      include: [
        ...this.include,
        {
          model: ApprovalLogs,
          required: false,
          // where: {
          //   action_type: "Initiation",
          // },
          include: {
            model: User,
            attributes: ["ad_logon_name"],
          },
        },
      ],
    },
    res
  );
});

// cron job API
exports.sendCronJobMail = expressAsyncHandler(async (req, res) => {
  const crs = await ChangeRequests.findAll({
    where: {
      "active": true,
      "is_rejected": false,
      "updated_at": {
        [Op.lt]: new Date(
          new Date() - process.env.CRON_JOB_INTERVAL * 60 * 60 * 1000
        ),
      },
      "$change_status.order$": {
        [Op.ne]: 15,
      },
    },
    include: this.include,
    order: [["updated_at", "DESC"]],
  });

  for (const item of crs) {
    let maildata = {};
    const url = `${
      process.env.FRONTEND_BASE_URL
    }/requests/${item?.change_status?.dataValues?.label
      .replace(/ /g, "-")
      .toLowerCase()}/${item?.request_code}`;
    // await approveRecipients(item, maildata);
    if (item.next_action_user) {
      maildata.to = item?.next_user?.dataValues?.email;
    } else {
      if (item?.change_status?.dataValues?.order === 4) {
        const qualityManagers = await Groups.findOne({
          attributes: [],
          include: [
            {
              attributes: [],
              model: Roles,
              as: "user_role",
              where: {
                role_name: "Quality Management",
              },
            },
            {
              model: User,
              as: "users",
              attributes: ["email", "ad_logon_name"],
            },
          ],
        });
        maildata.to = qualityManagers.users.map(
          (user) => user.dataValues.email
        );
      } else if (item?.change_status?.dataValues?.order === 6) {
        const CRBUsers = await Groups.findOne({
          attributes: [],
          include: [
            {
              attributes: [],
              model: Roles,
              as: "user_role",
              where: {
                role_name: "Change Review Board",
              },
            },
            {
              model: User,
              as: "users",
              attributes: ["email", "ad_logon_name"],
            },
          ],
        });
        maildata.to = CRBUsers.users.map((user) => user?.email);
      } else if (item?.change_status?.dataValues?.order === 11) {
        const DAUser = await Groups.findOne({
          attributes: [],
          include: [
            {
              attributes: [],
              model: Roles,
              as: "user_role",
              where: {
                role_name: "Dedicated Authorizer",
              },
            },
            {
              model: User,
              as: "users",
              attributes: ["email", "ad_logon_name"],
            },
          ],
        });

        maildata.to = DAUser.users.map((user) => user?.email);
      } else if (item?.change_status?.dataValues?.order === 12) {
        const compRevUser = await Groups.findOne({
          attributes: [],
          include: [
            {
              attributes: [],
              model: Roles,
              as: "user_role",
              where: {
                role_name: "IT Compliance",
              },
            },
            {
              model: User,
              as: "users",
              attributes: ["email", "ad_logon_name"],
            },
          ],
        });

        maildata.to = compRevUser.users.map((user) => user?.email);
      }
    }
    maildata.cc = item?.change_created_by?.dataValues?.email;
    setTimeout(async () => {
      const { cc } = await getDelgatedUsers([
        ...(Array.isArray(maildata.to) ? maildata.to : [maildata.to]),
        ...(Array.isArray(maildata.cc) ? maildata.cc : [maildata.cc]),
      ]);
      await sendMail({
        to: maildata.to,
        cc: Array.isArray(maildata.cc)
          ? [...maildata.cc, ...cc]
          : [maildata.cc, ...cc],
        html: getHTML(
          {
            request_code: item?.request_code,
            business_process:
              item?.change_business_process?.dataValues?.label || "-",
            technical_process:
              item?.change_technical_process?.dataValues?.label || "-",
            config_item:
              item?.change_configuration_item?.dataValues?.label || "-",
            scope: item?.change_location?.dataValues?.label || "-",
            short_desc: item?.short_description || "-",
            action: `Reminder Mail`,
            next_action:
              "Your action is Pending. Please review CR and do the necessary actions",
            status: item?.change_status?.dataValues?.label || "-",
          },
          `${url}`
        ),
        subject: `Change Request Action Pending | ${item.request_code} | ${
          item?.change_configuration_item?.dataValues?.label || "-"
        } | ${item?.change_status?.dataValues?.label || "-"} Stage`,
      });
    }, process.env.TIMEOUT_FOR_MAIL_CHAIN);
  }

  // console.log(crs);
  return res ? res.end() : true;
});

const approveRecipients = async (after, maildata = {}) => {
  switch (after.change_status.order) {
    case 0:
    case 1:
    case 2:
    case 3:
    case 8:
    case 10:
    case 14:
    case 15:
      maildata.to = after.change_created_by;
      const delegatedUsers = DelegateUser.findAll({
        include: [
          {
            model: User,
            where: {
              email: after.change_created_by.email,
            },
            as: "delegatedFrom",
            attributes: ["email"],
          },
          {
            model: User,
            as: "delegatedTo",
            attributes: ["email", ["ad_logon_name", "label"]],
          },
        ],
      });

      let cc = [];

      if (delegatedUsers && delegatedUsers.length) {
        for (const user of delegatedUsers) {
          cc.push(user.delegatedTo);
        }
      }

      maildata.cc = cc;
      break;
    case 4:
      const qualityManagers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Quality Management",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });
      maildata.to = qualityManagers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 5:
    case 7:
    case 13:
      maildata.to = after.it_reponsible_user;
      maildata.cc = after.change_created_by;
      break;
    case 6:
      const CRBUsers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Change Review Board",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });
      const businessProcessType = await BusinessProcessTypes.findOne({
        where: {
          business_process_type:
            after.change_business_process.business_process_type,
        },
      });

      maildata.to = CRBUsers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      let arr = [];
      if (businessProcessType && businessProcessType.emails) {
        for (const email of businessProcessType.emails.split(",")) {
          arr.push({
            email,
            label: email,
          });
        }
      }
      maildata.cc = [after.change_created_by, ...arr];

      break;
    case 7.1:
      const codeReviewerUsers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Code Reviewer",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = codeReviewerUsers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 9:
      maildata.to = after.process_expert_user;
      maildata.cc = after.change_created_by;
      break;
    case 11:
      const DAUser = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Dedicated Authorizer",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = DAUser.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 12:
      const compRevUser = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "IT Compliance",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = compRevUser.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 1.1:
      const businessProcess = await BusinessProcess.findOne({
        where: { uuid: after.change_business_process.value },
      });
      const users = await User.findAll({
        include: [
          {
            model: BuisnessProcessRole,
            as: "buisnessProcessRoles",
            where: {
              uuid: businessProcess.business_process_role_id,
            },
          },
        ],
      });
      maildata.to = users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
    default:
      break;
  }
};
const rejectRecipients = async (after, maildata, uuid) => {
  switch (after.change_status.order) {
    case 0:
    case 1:
    case 2:
    case 3:
    case 8:
    case 10:
    case 14:
    case 15:
      maildata.to = after.change_created_by;
      break;
    case 4:
      const qualityManagers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Quality Management",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });
      maildata.to = qualityManagers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 5:
    case 7:
    case 13:
      maildata.to = after.it_reponsible_user;
      maildata.cc = after.change_created_by;
      break;
    case 6:
      const CRBUsers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Change Review Board",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });
      maildata.to = CRBUsers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 7.1:
      const codeReviewerUsers = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Code Reviewer",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = codeReviewerUsers.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 9:
      maildata.to = after.process_expert_user;
      maildata.cc = after.change_created_by;
      break;
    case 11:
      const DAUser = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "Dedicated Authorizer",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = DAUser.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 12:
      const compRevUser = await Groups.findOne({
        attributes: [],
        include: [
          {
            attributes: [],
            model: Roles,
            as: "user_role",
            where: {
              role_name: "IT Compliance",
            },
          },
          {
            model: User,
            as: "users",
            attributes: ["email", "ad_logon_name"],
          },
        ],
      });

      maildata.to = compRevUser.users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
      break;
    case 1.1:
      const businessProcess = await BusinessProcess.findOne({
        where: { uuid: after.change_business_process.value },
      });
      const users = await User.findAll({
        include: [
          {
            model: BuisnessProcessRole,
            as: "buisnessProcessRoles",
            where: {
              uuid: businessProcess.business_process_role_id,
            },
          },
        ],
      });
      maildata.to = users.map((user) => ({
        email: user.email,
        label: user.ad_logon_name,
      }));
      maildata.cc = after.change_created_by;
    default:
      break;
  }
};
const rejectNextActionUser = async (cr) => {
  switch (cr.change_status.order) {
    case 0:
    case 1:
    case 2:
    case 3:
    case 8:
    case 10:
    case 14:
    case 15:
      cr.next_action_user =
        cr?.change_created_by?.value ||
        cr?.change_created_by?.dataValues?.value;

      break;
    case 4:
    case 7.1:
      cr.next_action_user = null;
      break;
    case 5:
    case 7:
    case 13:
      cr.next_action_user =
        cr?.it_reponsible_user?.value ||
        cr?.it_reponsible_user?.dataValues?.value;
      break;
    case 6:
      cr.next_action_user = null;
      break;
    case 9:
      cr.next_action_user =
        cr?.process_expert_user?.value ||
        cr?.process_expert_user?.dataValues?.value;

      break;
    case 11:
      cr.next_action_user = null;
      break;
    case 12:
      cr.next_action_user = null;
      break;
    default:
      break;
  }
};
const sendMailOnAssignToChange = async (
  beforeUser,
  afterUser,
  data,
  url,
  audit_trail_uuid
) => {
  const { cc, ccLabel } = await getDelgatedUsers([
    afterUser.email,
    beforeUser.email,
  ]);
  sendMail({
    to: afterUser.email,
    cc: [beforeUser.email, ...cc],
    html: getHTML(data, `${url}`),
    subject: `Change Request Re-assigned | ${data.request_code} | ${data.config_item} | ${data.status} Stage `,
  });

  await AuditTrail.update(
    { comment: data.action },
    { where: { uuid: audit_trail_uuid } }
  );
  await Email.create({
    to_email: afterUser.label,
    cc: [beforeUser.label, ...ccLabel].join(", "),
    subject: `Change Request Re-assigned | ${data.request_code} | ${data.config_item} | ${data.status} Stage `,
    status: "Re-assigned",
    audit_trail_id: audit_trail_uuid,
  });
};
exports.getCSVExport = expressAsyncHandler(async (req, res) => {
  var where = {};
  if (req && req.body.start_date) {
    where = {
      created_at: literal(
        `CAST([ChangeRequests].[created_at] AS DATE) BETWEEN N'${req.body.start_date}' AND N'${req.body.end_date}'`
      ),
    };
  }
  const data = await ChangeRequests.findAll({
    where: where,
    order: [[{ model: ApprovalLogs }, "created_at", "asc"]],
    attributes: [
      "uuid",
      "request_code",
      "from_inc",
      "from_inc_value",
      "short_description",
      "description",
      "risk_assessment",
      "showFSR",
      "is_document",
      "is_training",
      "is_sap_authorization",
      "testing_done",
      "code_review_required",
      "sap_transport_number",
      "testing_done_uat",
      "process_documentation_update",
      "req_training_provided",
      "auth_chngs_verified_approved",
      "chng_applied_prod_sys",
      "is_rejected",
      "created_at",
      "is_parked",
      [
        literal(
          `(CASE WHEN [ChangeRequests].[is_rejected] = 1 THEN 'Change Cancelled' WHEN [ChangeRequests].[is_parked] = 1 THEN 'Change Parked' ELSE change_status.status_name END)`
        ),
        "cr_status_to_show",
      ],
    ],
    include: [
      ...this.include,
      {
        model: ApprovalLogs,
        attributes: ["id", "comment", "action_type", "created_at"],
        seprate: true,
        include: [
          {
            model: Statuses,
            as: "approval_status",
            attributes: [["status_name", "label"], "order"],
          },
          {
            model: User,
            attributes: ["ad_logon_name"],
            as: "assigned_to_user",
          },
        ],
      },
      {
        model: GxpAnswers,
        include: {
          model: GxpQuestions,
          attributes: ["question"],
        },
        attributes: ["answer"],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  if (!res || true) {
    let headers = [
      { label: "CR Number", key: "request_code" },
      { label: "Requester", key: "change_created_by.label" },
      { label: "On behalf Of", key: "on_behalf_of_user.label" },
      { label: "Business Process", key: "change_business_process.label" },
      { label: "Technical Process", key: "change_technical_process.label" },
      { label: "Configuration Item", key: "change_configuration_item.label" },
      { label: "Scope", key: "change_location.label" },
      { label: "Process Expert", key: "process_expert_user.label" },
      { label: "IT Responsible", key: "it_reponsible_user.label" },
      { label: "Source of CR", key: "from_inc" },
      { label: "Ticket Number", key: "from_inc_value" },

      { label: "Short Description", key: "short_description" },
      { label: "Detaild Description", key: "description" },
      { label: "URS-Assigned to person", key: "urs_assigned_to" },
      //   { label: "URS-Comment", key: "urs_comment" },
      //   { label: "All GxP Question and answers", key: "all_question_and_answers" },
      { label: "GxP Status", key: "gxp_status" },
      //   { label: "GxP-Comment", key: "gxp_comment" },
      { label: "Risk Analysis Required or not", key: "risk_assessment" },
      { label: "Functional Specification Required or not", key: "showFSR" },
      {
        label: "Functional Specification Required-Assigned to person",
        key: "fsr_assigned_to",
      },
      //   { label: "Functional Specification Required-Comment", key: "fsr_comment" },
      //   { label: "Document updated or not", key: "is_document" },
      { label: "Training done or not", key: "is_training" },

      //   { label: "Change Review Board-Comment", key: "chng_review_brd_comment" },
      { label: "Testing", key: "testing_done" },

      { label: "CR Release information", key: "releas_assign_to_change.label" },
      { label: "Testing done or not", key: "testing_done" },

      { label: "SAP Transport Number(s)", key: "sap_transport_number" },
      { label: "Status", key: "cr_status_to_show" },
      { label: "Created On", key: "created_at" },
      { label: "Development-Assigned to person", key: "dev_assigned_to" },
      //   { label: "Development-Comment", key: "dev_comment" },
      {
        label: "Is Testing, Incl. Negative Testing, Done and Documented or not",
        key: "testing_done_uat",
      },
      { label: "UAT-Assigned to person", key: "uat_assigned_to" },
      //   { label: "UAT-Comment", key: "uat_comment" },
      {
        label: "Process/System Documentation Updated or not",
        key: "process_documentation_update",
      },
      { label: "Documentation-Assigned to person", key: "doc_assigned_to" },
      //   { label: "Documentation-Comment", key: "doc_comment" },
      {
        label: "Required Training Provided or not",
        key: "req_training_provided",
      },
      { label: "Training-Assigned to person", key: "training_assigned_to" },
      //   { label: "Training-Comment", key: "training_comment" },
      {
        label: "Authorization Changes Verified And Approved or not",
        key: "auth_chngs_verified_approved",
      },
      //   { label: "Access Review-Comment", key: "acc_rev_comment" },
      {
        label: "Change Applied to Productive System or not",
        key: "chng_applied_prod_sys",
      },
      //   { label: "Compliance Approval-Comment", key: "comp_app_comment" },
      //   { label: "Implementation-Comment", key: "imp_comment" },
      {
        label: "Approve Implementation-Assigned to person",
        key: "app_imp_assigned_to",
      },
      {
        label: "Forward date of Initiation",
        key: "init",
      },
      {
        label: "Forward date of URS",
        key: "urs",
      },
      {
        label: "Forward date of GxP Assessment",
        key: "gxp",
      },
      {
        label: "Forward date of Risk Analysis",
        key: "ra",
      },
      {
        label: "Forward date of Functional Specification Requirement",
        key: "fsr",
      },
      {
        label: "Forward date of Change Review Board",
        key: "chng_app",
      },
      {
        label: "Forward date of Development",
        key: "dev",
      },
      {
        label: "Forward date of UAT",
        key: "uat",
      },
      {
        label: "Forward date of Documentation",
        key: "doc",
      },
      {
        label: "Forward date of Training",
        key: "training",
      },
      {
        label: "Forward date of Access Review",
        key: "acc_rev",
      },
      {
        label: "Forward date of Complaince Approval",
        key: "comp_app",
      },
      {
        label: "Forward date of Implementation",
        key: "imp",
      },
      {
        label: "Forward date of Approve Implementation",
        key: "app_imp",
      },
      {
        label: "Last Updated",
        key: "updated_at",
      },
      { label: "Results from former CR", key: "former_cr_code" },
      { label: "SAP Authorization Change", key: "is_sap_authorization" },
      { label: "Code Review Done", key: "code_review_required" },
      { label: "Is CR Parked", key: "is_parked" },
    ];

    let csvHeaders = `"${headers
      .map((item) => {
        return item.label;
      })
      .join(`";"`)}"`;
    let file_path = `${process.env.CRON_JOB_FOR_POWERBI_FILE_PATH}/${
      process.env.CRON_JOB_FOR_POWERBI_FILE_NAME
    }_${moment(new Date()).format("DD-MMM-YYYY_H-mm-ss")}.csv`;
    if (!fs.existsSync(process.env.CRON_JOB_FOR_POWERBI_FILE_PATH)) {
      fs.mkdirSync(process.env.CRON_JOB_FOR_POWERBI_FILE_PATH);
    }
    fs.writeFileSync(file_path, csvHeaders, (err) => {
      if (err) {
        console.error(err);
      }
    });

    data.map((item) => {
      let obj = {
        ...item.dataValues,
        description: item.dataValues.description.replace(/\s+/g, " ").trim(),
        created_at: `${moment(item.dataValues.created_at).format(
          "DD.MM.YYYY"
        )}`,
        updated_at: `${moment(item.dataValues.updated_at).format(
          "DD.MM.YYYY"
        )}`,
        former_cr_code: item.dataValues.former_cr
          ? item.dataValues.former_cr.request_code
          : "",
        risk_assessment:
          item.dataValues.risk_assessment === false
            ? "No"
            : item.dataValues.risk_assessment === true
            ? "Yes"
            : "",
        showFSR:
          item.dataValues.showFSR === false
            ? "No"
            : item.dataValues.showFSR === true
            ? "Yes"
            : "",
        is_document:
          item.dataValues.is_document === false
            ? "No"
            : item.dataValues.is_document === true
            ? "Yes"
            : "",
        is_training:
          item.dataValues.is_training === false
            ? "No"
            : item.dataValues.is_training === true
            ? "Yes"
            : "",
        is_sap_authorization:
          item.dataValues.is_sap_authorization === false
            ? "No"
            : item.dataValues.is_sap_authorization === true
            ? "Yes"
            : "",
        testing_done:
          item.dataValues.testing_done === false
            ? "No"
            : item.dataValues.testing_done === true
            ? "Yes"
            : "",
        code_review_required:
          item.dataValues.code_review_required === false
            ? "No"
            : item.dataValues.code_review_required === true
            ? "Yes"
            : "",
        testing_done_uat:
          item.dataValues.testing_done_uat === false
            ? "No"
            : item.dataValues.testing_done_uat === true
            ? "Yes"
            : "",
        process_documentation_update:
          item.dataValues.process_documentation_update === false
            ? "No"
            : item.dataValues.process_documentation_update === true
            ? "Yes"
            : "",
        req_training_provided:
          item.dataValues.req_training_provided === false
            ? "No"
            : item.dataValues.req_training_provided === true
            ? "Yes"
            : "",
        auth_chngs_verified_approved:
          item.dataValues.auth_chngs_verified_approved === false
            ? "No"
            : item.dataValues.auth_chngs_verified_approved === true
            ? "Yes"
            : "",
        chng_applied_prod_sys:
          item.dataValues.chng_applied_prod_sys === false
            ? "No"
            : item.dataValues.chng_applied_prod_sys === true
            ? "Yes"
            : "",
        //   all_question_and_answers: item.dataValues.GxpAnswers.map((q) => {
        //     return `${q.GxpQuestion.question} : ${
        //       q.answer === false ? "No" : "Yes"
        //     }`;
        //   }).join(", "),
        gxp_status: item.dataValues.GxpAnswers?.length
          ? item.dataValues?.GxpAnswers.some((e) => e.answer)
            ? "Yes"
            : "No"
          : "",
        functional_specification_status:
          item.dataValues?.functional_specification_status_change?.dataValues
            ?.label,
      };

      let status = {};
      let timeLine = {};
      let functions = {
        0: (approval) => {
          if (approval.action_type === "Initiation") {
            timeLine["init_start_time"] = approval.created_at;
          }
          if (approval.action_type === "Approved") {
            timeLine["init_end_time"] = approval.created_at;
            timeLine["init"] = moment(timeLine["init_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["init"] = moment(timeLine["init_start_time"]).from(
            //     moment(timeLine["init_end_time"]),
            //     true
            //   );
            timeLine["urs_start_time"] = approval.created_at;
          }
        },
        1: (approval) => {
          status["urs_assigned_to"] = approval?.assigned_to_user?.ad_logon_name;
          status["urs_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["urs_end_time"] = approval.created_at;
            timeLine["urs"] = moment(timeLine["urs_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["urs"] = moment(timeLine["urs_start_time"]).from(
            //     moment(timeLine["urs_end_time"]),
            //     true
            //   );
            timeLine["gxp_start_time"] = approval.created_at;
          }
        },
        2: (approval) => {
          status["gxp_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["gxp_end_time"] = approval.created_at;
            timeLine["gxp"] = moment(timeLine["gxp_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["gxp"] = moment(timeLine["gxp_start_time"]).from(
            //     moment(timeLine["gxp_end_time"]),
            //     true
            //   );
            timeLine["ra_start_time"] = approval.created_at;
          }
        },
        3: (approval) => {
          if (approval.action_type === "Approved") {
            timeLine["ra_end_time"] = approval.created_at;
            timeLine["ra"] = moment(timeLine["ra_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["ra"] = moment(timeLine["ra_start_time"]).from(
            //     moment(timeLine["ra_end_time"]),
            //     true
            //   );
            timeLine["fsr_start_time"] = approval.created_at;
          }
        },
        5: (approval) => {
          status["fsr_assigned_to"] = approval?.assigned_to_user?.ad_logon_name;
          status["fsr_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["fsr_end_time"] = approval.created_at;
            timeLine["fsr"] = moment(timeLine["fsr_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["fsr"] = moment(timeLine["fsr_start_time"]).from(
            //     moment(timeLine["fsr_end_time"]),
            //     true
            //   );
            timeLine["chng_app_start_time"] = approval.created_at;
          }
        },
        6: (approval) => {
          status["chng_review_brd_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["chng_app_end_time"] = approval.created_at;
            timeLine["chng_app"] = moment(timeLine["chng_app_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["chng_app"] = moment(
            //     timeLine["chng_app_start_time"]
            //   ).from(moment(timeLine["chng_app_end_time"]));
            timeLine["dev_start_time"] = approval.created_at;
          }
        },
        7: (approval) => {
          status["dev_assigned_to"] = approval?.assigned_to_user?.ad_logon_name;
          status["dev_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["dev_end_time"] = approval.created_at;
            timeLine["dev"] = moment(timeLine["dev_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["dev"] = moment(timeLine["dev_start_time"]).from(
            //     moment(timeLine["dev_end_time"]),
            //     true
            //   );
            timeLine["uat_start_time"] = approval.created_at;
          }
        },
        8: (approval) => {
          status["uat_assigned_to"] = approval?.assigned_to_user?.ad_logon_name;
          status["uat_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["uat_end_time"] = approval.created_at;
            timeLine["uat"] = moment(timeLine["uat_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["uat"] = moment(timeLine["uat_start_time"]).from(
            //     moment(timeLine["uat_end_time"]),
            //     true
            //   );
            timeLine["doc_start_time"] = approval.created_at;
          }
        },
        9: (approval) => {
          status["doc_assigned_to"] = approval?.assigned_to_user?.ad_logon_name;
          status["doc_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["doc_end_time"] = approval.created_at;
            timeLine["doc"] = moment(timeLine["doc_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["doc"] = moment(timeLine["doc_start_time"]).from(
            //     moment(timeLine["doc_end_time"]),
            //     true
            //   );
            timeLine["training_start_time"] = approval.created_at;
          }
        },
        10: (approval) => {
          status["training_assigned_to"] =
            approval?.assigned_to_user?.ad_logon_name;
          status["training_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["training_end_time"] = approval.created_at;
            timeLine["training"] = moment(timeLine["training_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["training"] = moment(
            //     timeLine["training_start_time"]
            //   ).from(moment(timeLine["training_end_time"]));
            timeLine["acc_rev_start_time"] = approval.created_at;
          }
        },
        11: (approval) => {
          status["acc_rev_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["acc_rev_end_time"] = approval.created_at;
            timeLine["acc_rev"] = moment(timeLine["acc_rev_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["acc_rev"] = moment(
            //     timeLine["acc_rev_start_time"]
            //   ).from(moment(timeLine["acc_rev_end_time"]));
            timeLine["comp_app_start_time"] = approval.created_at;
          }
        },
        12: (approval) => {
          status["comp_app_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["comp_app_end_time"] = approval.created_at;
            timeLine["comp_app"] = moment(timeLine["comp_app_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["comp_app"] = moment(
            //     timeLine["comp_app_start_time"]
            //   ).from(moment(timeLine["comp_app_end_time"]));
            timeLine["imp_start_time"] = approval.created_at;
          }
        },
        13: (approval) => {
          status["imp_comment"] = approval?.comment;
          if (approval.action_type === "Approved") {
            timeLine["imp_end_time"] = approval.created_at;
            timeLine["imp"] = moment(timeLine["imp_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["imp"] = moment(timeLine["imp_start_time"]).from(
            //     moment(timeLine["imp_end_time"]),
            //     true
            //   );
            timeLine["app_imp_start_time"] = approval.created_at;
          }
        },
        14: (approval) => {
          status["app_imp_assigned_to"] =
            approval?.assigned_to_user?.ad_logon_name;
          if (approval.action_type === "Approved") {
            timeLine["app_imp_end_time"] = approval.created_at;
            timeLine["app_imp"] = moment(timeLine["app_imp_end_time"]).format(
              "DD.MM.YYYY"
            );
            //   timeLine["app_imp"] = moment(
            //     timeLine["app_imp_start_time"]
            //   ).from(moment(timeLine["app_imp_end_time"]));
          }
        },
      };
      for (const approval of item.dataValues.ApprovalLogs) {
        if (functions[approval?.approval_status?.order]) {
          functions[approval?.approval_status?.order](approval);
        }
      }
      let csVData = { ...obj, ...status, ...timeLine };
      let row = "\n";
      headers.map((header) => {
        if (header.key.includes(".")) {
          if (
            csVData[header.key.split(".")[0]] &&
            csVData[header.key.split(".")[0]][header.key.split(".")[1]]
          ) {
            row += `"${
              csVData[header.key.split(".")[0]][header.key.split(".")[1]] ?? ""
            }";`;
          } else {
            row += `"${
              csVData[header.key.split(".")[0]]?.dataValues[
                header.key.split(".")[1]
              ] ?? ""
            }";`;
          }
        } else {
          if (csVData[header.key]) {
            row += `"${csVData[header.key] ?? ""}";`;
          } else {
            row += `"${
              csVData.dataValues ? csVData.dataValues[header.key] ?? "" : ""
            }";`;
          }
        }
      });
      fs.appendFileSync(file_path, row, (err) => {
        if (err) {
          console.error(err);
        }
      });
    });
    console.log(
      "CSV genertation done! Now uploading to SharePint....".green.inverse.bold
    );
    if (process.env.APP_ENVIRONMENT == "production") {
      const fileBuffer = fs.readFileSync(file_path, (err) => {
        if (err) {
          console.error(err);
        }
      });
      await spPowerBi.authenticate(process.env.SP_USER, process.env.SP_PASS);
      console.log("SharePoint Connected...".magenta.inverse.bold.underline);
      await spPowerBi.getWebEndpoint();
      const spObj = {
        path: `${process.env.SP_DIR_PATH_FOR_CRON_JOB}`,
        fileName: `${process.env.CRON_JOB_FOR_POWERBI_SP_FILE_NAME}`,
        data: fileBuffer,
      };

      try {
        console.log(
          "Trying to delete existing file...".magenta.inverse.bold.underline
        );
        await spPowerBi.deleteFile(spObj);
      } catch (error) {
        console.log(error);
        console.log("File deletion failed...".magenta.inverse.bold.underline);
      }
      console.log("Trying to upload file...".magenta.inverse.bold.underline);
      await spPowerBi.createFile(spObj);
      console.log(
        "Cron Job File Uploaded to SharePoint...".magenta.inverse.bold.underline
      );
    }
  }
  return res ? res.json({ data }) : true;
});
exports.createDraftChangeRequest = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  if (req.body.short_description.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Short Description should be at least 6 characters long`,
    });
  }
  if (req.body.short_description.length > 150) {
    return res.status(400).json({
      success: false,
      msg: `Short Description is too long. Expected: 150 characters max, Given: ${req.body.short_description.length}`,
    });
  }
  if (req.body.description.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Description should be at least 6 characters long`,
    });
  }

  const status = await Statuses.findOne({
    where: { order: -1 },
  });
  if (req.body.comment && req.body.comment.length < 6) {
    return res.status(400).json({
      success: false,
      msg: `Comment should be at least 6 characters long`,
    });
  }

  req.body.next_action_user = req?.user?.uuid;

  let changeRequest = await ChangeRequests.create({
    ...req.body,
    created_by: req.body.on_behalf_of_user_id
      ? req.body.on_behalf_of_user_id
      : req?.user?.uuid,
    t_status_id: status?.uuid,
    id: undefined,
    request_code: undefined,
    uploaded_urs_before_init: true,
  });

  try {
    await createFoldersAtSharePoint(changeRequest.request_code);
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    var params = {
      logonname: req.user.email,
      listTitle: `${process.env.SP_DIR_PATH.slice(
        1
      )}${`/${changeRequest.request_code}/URS`}`,
      targetRoleDefinitionName: "Edit",
      actiontype: "add", // accepts 'add' or 'revoke'
      domainGroup: null,
    };
    await sp.setUserPermission(params);
    if (req.body.on_behalf_of_user_id) {
      var on_behalf_of_user = await User.findOne({
        where: {
          uuid: req.body.on_behalf_of_user_id,
        },
      });
      params.logonname = on_behalf_of_user.email;
      await sp.setUserPermission(params);
    }
  } catch (error) {
    console.log(error);
    await ChangeRequests.destroy({
      where: {
        id: changeRequest.id,
      },
    });
    await sequelize.query(
      `DBCC CHECKIDENT('t_change_requests', RESEED, ${+changeRequest.id - 1})`
    );
    return res.status(503).json({
      success: false,
      msg: "Sharepoint Folder Creation Error!",
    });
  }

  changeRequest = await ChangeRequests.findOne({
    where: {
      uuid: changeRequest.uuid,
    },
    include: this.include,
  });

  const auditTrail = await AuditTrail.create({
    is_created: true,
    change_id: changeRequest.uuid,
    updated_by_id: req.user.ad_logon_name,
    comment: `Change Request created by ${req.user.ad_logon_name}`,
  });
  await AuditTrailRecord.create({
    audit_trail_id: auditTrail.uuid,
    permissions_assignd: JSON.stringify({
      user: req.body.on_behalf_of_user_id
        ? `${req.user.ad_logon_name}, ${on_behalf_of_user.ad_logon_name}`
        : req.user.ad_logon_name,
      permission: true,
      path: `/${changeRequest.request_code}/URS`,
      time: Date.now(),
    }),
  });

  res.status(201).json({
    success: true,
    msg: "Change request created successfully",
    data: {
      ...changeRequest.dataValues,
      urs_sp_link: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${changeRequest.request_code}/URS`,
    },
  });
});
const nextActionText = {
  0: "Review and approve or reject the initiated Change Request",
  1: "Create and upload URS documents and submit for approval",
  1.1: "Review/Modify the Business Case and Approve/Reject the CR",
  2: "Answer GxP questions and submit for approval",
  3: "Create and upload Risk Assessment documents and submit for approval",
  5: "Create and upload Functional Specification documents",
  6: "Review and approve Change Request for development and implementation or reject it",
  7: "Development or customizing of change in the test and quality system",
  7.1: "Code Quality Assurance and approve/reject the same based on thorough review",
  8: "Create and document test plan and execute user acceptance testing ¦ Remember to cover and mitigate identified risks",
  9: "Confirmation that documentation related to that change request is updated (e.g., Blueprint or Process documentation)",
  10: "Confirmation that end-user training has been executed and documented",
  11: " Confirmation that application authorization related to that change has been reviewed and that it is in line with application security strategy and compliance requirements",
  12: "Confirmation that change-related documents and the approval process are compliant with Medela’s validation requirements",
  13: "Assign change request to appropriate release and confirm implementation to the production system",
  14: "Verify and confirm that implemented change is working in the production system as tested during UAT",
};
const rejectActionText = {
  0: "Update and upload the Change Request Information",
  1: "update and upload URS documents and submit for approval",
  1.1: "Review/Modify the Business Case and Approve/Reject the CR",
  2: "Update GxP questions and submit for approval",
  3: "Update and upload Risk Assessment documents and submit for approval",
  5: "Update and upload Functional Specification documents",
  6: "Review and approve Change Request for development and implementation or reject it",
  7: "Development or customizing of change in the test and quality system",
  7.1: "Code Quality Assurance and approve/reject the same based on thorough review",
  8: "Update and document test plan and execute user acceptance testing ¦ Remember to cover and mitigate identified risks",
  9: "Confirmation that documentation related to that change request is updated (e.g., Blueprint or Process documentation)",
  10: "Confirmation that end-user training has been executed and documented",
  11: " Confirmation that application authorization related to that change has been reviewed and that it is in line with application security strategy and compliance requirements",
  12: "Confirmation that change-related documents and the approval process are compliant with Medela’s validation requirements",
  13: "Assign change request to appropriate release and confirm implementation to the production system",
  14: "Verify and confirm that implemented change is working in the production system as tested during UAT",
};
const nextActionTextForReassign = {
  0: "Review and approve or reject the initiated Change Request",
  1: "Review and approve or reject URS documents",
  1.1: "Review/Modify the Business Case and Approve/Reject the CR",
  2: "Review and approve or reject GxP Assesment",
  3: "Review and approve or reject Risk Assessment",
  5: "Create and upload Functional Specification documents",
  6: "Review and approve Change Request for development and implementation or reject it",
  7: "Development or customizing of change in the test and quality system",
  7.1: "Code Quality Assurance and approve/reject the same based on thorough review",
  8: "Create and document test plan and execute user acceptance testing ¦ Remember to cover and mitigate identified risks",
  9: "Confirmation that documentation related to that change request is updated (e.g., Blueprint or Process documentation)",
  10: "Confirmation that end-user training has been executed and documented",
  11: "Confirmation that application authorization related to that change has been reviewed and that it is in line with application security strategy and compliance requirements",
  12: "Confirmation that change-related documents and the approval process are compliant with Medela’s validation requirements",
  13: "Assign change request to appropriate release and confirm implementation to the production system",
  14: "Verify and confirm that implemented change is working in the production system as tested during UAT",
};

exports.reactivateChangeRequest = expressAsyncHandler(async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    let uuid = req.params.uuid;

    const changeRequest = await ChangeRequests.findOne({
      where: {
        request_code: uuid,
      },
    });

    if (!changeRequest) {
      return res.status(404).json({
        success: false,
        msg: `There is no change request for this request code ${uuid}`,
      });
    }

    const auditTrail = JSON.parse(
      JSON.stringify(
        await AuditTrailRecord.findOne({
          where: {
            field: "Status",
            after: "Change Terminated",
          },
          order: [[{ model: AuditTrail }, "created_at", "DESC"]],
          include: [
            {
              model: AuditTrail,
              where: {
                change_id: changeRequest.uuid,
              },
            },
          ],
        })
      )
    );

    let where = {
      status_name: auditTrail.before,
    };

    if (auditTrail.before === "Change Request Information") {
      where["order"] = 0;
    }
    let status = JSON.parse(
      JSON.stringify(
        await Statuses.findOne({
          where: where,
        })
      )
    );

    if (status) {
      let update = await ChangeRequests.update(
        {
          is_rejected: false,
          t_status_id: status.uuid,
        },
        {
          where: {
            request_code: uuid,
          },
          transaction,
        }
      );

      await transaction.commit();

      let changeRequest1 = await ChangeRequests.findOne({
        where: {
          uuid: changeRequest.uuid,
        },
        include: [
          {
            model: BusinessProcess,
            as: "change_business_process",
            attributes: [
              ["business_process_name", "label"],
              ["uuid", "value"],
              "business_process_type",
            ],
          },
          {
            model: TechnicalProcess,
            as: "change_technical_process",
            attributes: [
              ["technical_process_name", "label"],
              ["uuid", "value"],
            ],
          },
          {
            model: ConfigurationItems,
            as: "change_configuration_item",
            attributes: [
              ["configuration_item_name", "label"],
              ["uuid", "value"],
            ],
          },
          {
            model: Location,
            as: "change_location",
            attributes: [
              ["location_name", "label"],
              ["uuid", "value"],
            ],
          },
          {
            model: Statuses,
            as: "change_status",
            attributes: [["status_name", "label"], ["uuid", "value"], "order"],
          },
          {
            model: User,
            as: "change_created_by",
            attributes: [
              ["ad_logon_name", "label"],
              ["uuid", "value"],
              "email",
            ],
          },
          {
            model: User,
            as: "process_expert_user",
            attributes: [
              ["ad_logon_name", "label"],
              ["uuid", "value"],
              "email",
            ],
          },
          {
            model: User,
            as: "it_reponsible_user",
            attributes: [
              ["ad_logon_name", "label"],
              ["uuid", "value"],
              "email",
            ],
          },
        ],
        logging: true,
        subQuery: false,
      });

      await rejectNextActionUser(changeRequest1);

      await changeRequest1.save();

      const audit_trail = await AuditTrail.create({
        is_created: false,
        change_id: changeRequest1.uuid,
        updated_by_id: req?.user?.ad_logon_name,
        comment: req.body.comment,
      });

      await AuditTrailRecord.create({
        field: "Status",
        before: "Change Terminated",
        after: status.status_name,
        audit_trail_id: audit_trail.uuid,
      });

      let emailData = {
        request_code: changeRequest1.request_code,
        business_process:
          changeRequest1.change_business_process.dataValues.label,
        technical_process:
          changeRequest1.change_technical_process.dataValues.label,
        config_item: changeRequest1.change_configuration_item
          ? changeRequest1.change_configuration_item.dataValues.label
          : "",
        scope: changeRequest1.change_location.dataValues.label,
        short_desc: changeRequest1.short_description,
        action: `${req.user.ad_logon_name} has Reactivated Change request.`,
        next_action: "-",
        reason: req.body.comment,
        status: changeRequest1.change_status.dataValues.label,
      };

      const url = `${
        process.env.FRONTEND_BASE_URL
      }/requests/${changeRequest1.change_status.dataValues.label
        .replace(/ /g, "-")
        .toLowerCase()}/${uuid}`;

      const approvalLogs = JSON.parse(
        JSON.stringify(
          await ApprovalLogs.findAll({
            where: {
              t_change_request_id: changeRequest1.uuid,
            },
            include: [
              {
                model: User,
                as: "approval_created_by",
                attributes: [
                  ["ad_logon_name", "label"],
                  ["email", "email"],
                ],
              },
            ],
          })
        )
      );

      sendMail({
        to: approvalLogs.map((item) => item.approval_created_by.email),
        cc: [],
        subject: `Change Request Reactivated ${uuid} | ${
          changeRequest1.change_configuration_item?.dataValues?.label || "-"
        }`,
        html: getHTML(emailData, url),
      });

      let email = await Email.create({
        to_email: [
          ...new Set(
            approvalLogs.map((item) => item.approval_created_by.label)
          ),
        ].join(", "),
        cc: "",
        subject: `Change Request Reactivated ${uuid} | ${
          changeRequest1.change_configuration_item?.dataValues?.labe || "-"
        }`,
        status: status.status_name,
        audit_trail_id: audit_trail.uuid,
      });
    }
    return res.status(200).json({
      success: false,
      msg: `Change Reactivated Successfully`,
    });
  } catch (error) {
    await transaction.rollback();

    return res.status(400).json({
      success: false,
      msg: `Something went wrong`,
    });
  }
});

exports.closeAllCancelledRequest = expressAsyncHandler(async () => {
  const requests = await ChangeRequests.findAll({
    where: {
      updated_at: where(
        literal("CONVERT(DATE, [updated_at])"),
        "<=",
        moment(new Date()).subtract(1, "month").format("YYYY-MM-DD")
      ),
      is_rejected: true,
    },
    logging: true,
  });

  if (requests.length) {
    let status = await Statuses.findOne({
      where: {
        order: 15,
      },
    });

    await ChangeRequests.update(
      {
        t_status_id: status.id,
        is_rejected: false,
      },
      {
        where: {
          updated_at: where(
            literal("CONVERT(DATE, [updated_at])"),
            "<=",
            moment(new Date()).subtract(1, "month").format("YYYY-MM-DD")
          ),
          is_rejected: true,
        },
        logging: true,
      }
    );
    for (const request of requests) {
      const audit_trail = await AuditTrail.create({
        is_created: false,
        change_id: request.uuid,
        updated_by_id: "System",
      });
      await AuditTrailRecord.create({
        field: "Status",
        before: "Change Terminated",
        after: status.status_name,
        audit_trail_id: audit_trail.uuid,
      });
    }
  }
});
