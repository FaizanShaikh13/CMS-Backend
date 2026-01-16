const expressAsyncHandler = require("express-async-handler");
const { Op, literal } = require("sequelize/dist");
const GenericMethods = require("../../middlewares/GenericMethods");
const { ChangeRequests, User, ApprovalLogs } = require("../../models");
const {
  defaultAttributesForChangeRequest,

  include,
  group,
} = require("./changerequestController");

const queryBuilder = (text, filters) => {
  let obj = {};
  if (text) {
    let term = `%${text.replace(/-/g, " ")}%`;
    obj = {
      [Op.or]: {
        "request_code": literal(
          `LOWER(request_code) LIKE LOWER(N'${term}') OR LOWER(request_code) LIKE LOWER(N'%${text}%')`
        ),
        "from_inc_value": literal(
          `LOWER(from_inc_value) LIKE LOWER(N'${term}') OR LOWER(from_inc_value) LIKE LOWER(N'%${text}%')`
        ),
        "short_description": literal(
          `LOWER(short_description) LIKE LOWER(N'${term}') OR LOWER(short_description) LIKE LOWER(N'%${text}%')`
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
        ? filter.column.split(".")[0] + "." + filter.field
        : filter.column;
      if (obj[Op.and]) {
        if (["updated_at", "created_at"].includes(modelAlias)) {
          obj[Op.and][`[ChangeRequests].[${modelAlias}]`] = literal(
            `CONVERT(date, [ChangeRequests].[${modelAlias}]) ${filter.operator} CONVERT(date, '${filter.value}')`
          );
        } else if (modelAlias.startsWith("next_user")) {
          obj[Op.and] = {
            [Op.or]: {
              [`next_user.ad_logon_name`]: literal(
                `next_user.ad_logon_name ${filter.operator} '${filter.value}'`
              ),
              [`assigned_group.group_name`]: literal(
                `assigned_group.group_name ${filter.operator} '${filter.value}'`
              ),
            },
          };
        } else {
          obj[Op.and][`${modelAlias}`] = literal(
            `${modelAlias} ${filter.operator} '${filter.value}'`
          );
        }
      }
    }
  }
  if (filters && !filters.length && !text) {
    obj = {};
  }
  console.log(obj);
  return obj;
};

exports.getAllAssignedCRs = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }

  let subQuery = req.query.query ? false : false;
  return await GenericMethods.GetAllData(
    ChangeRequests,
    {
      ...query,
      attributes: [...defaultAttributesForChangeRequest],
      where: {
        [Op.and]: [
          {
            active: true,
            is_rejected: false,
            assign_cr_to_release: req.params.uuid,
          },
          { ...queryBuilder(req.query.query) },
        ],
      },
      subQuery: false,
      include: [
        ...include,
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
      group: [...group],
    },
    res
  );
});

exports.getAllSAPNumberCRs = expressAsyncHandler(async (req, res) => {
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
      attributes: [...defaultAttributesForChangeRequest],
      where: {
        [Op.and]: [
          {
            active: true,
            is_rejected: false,
            assign_cr_to_release: req.params.uuid,
          },
          { ...queryBuilder(req.query.query) },
        ],
      },
      subQuery: false,
      include: [
        ...include,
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
      group: [...group],
    },
    res
  );
});

exports.getAllNotAssignedReleaseCRs = expressAsyncHandler(async (req, res) => {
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
      attributes: [...defaultAttributesForChangeRequest],
      where: {
        [Op.and]: [
          {
            "active": true,
            "is_rejected": false,
            "$[change_status].[order]$": {
              [Op.in]: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
            },

            "assign_cr_to_release": null,
          },
          { ...queryBuilder(req.query.query, query.filters) },
        ],
      },
      subQuery: false,
      include: [
        ...include,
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
      group: [...group],
    },
    res
  );
});
