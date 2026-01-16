const expressAsyncHandler = require("express-async-handler");
const {
  AuditTrailRecord,
  AuditTrail,
  Email,
  User,
  ChangeRequests,
  Statuses,
  AdminAuditTrials,
  AdminAuditTrialFields,
  sequelize,
} = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { literal, Op } = require("sequelize/dist");
const moment = require("moment");

exports.getAuditRecords = expressAsyncHandler(async (req, res) => {
  const change = await ChangeRequests.findOne({
    where: {
      request_code: req.params.uuid,
    },
    include: [
      {
        model: User,
        as: "change_created_by",
        attributes: ["ad_logon_name"],
      },
      {
        model: Statuses,
        as: "change_status",
        attributes: ["status_name"],
      },
    ],
  });
  if (!change) {
    return res.status(404).json({
      success: false,
      msg: `Change Request not found with request code ${req.params.uuid}`,
    });
  }
  const data = await AuditTrail.findAll({
    where: {
      change_id: change.uuid,
    },
    attributes: [
      "created_at",
      "updated_by_id",
      "is_created",
      "comment",
      "is_change_business",
    ],
    order: [["created_at", "DESC"]],
    include: [
      {
        model: AuditTrailRecord,
        as: "audit_trail_records",
        attributes: [
          "field",
          "after",
          "before",
          "documents_uploaded",
          "permissions_assignd",
        ],
      },
      {
        model: Email,
        as: "email_audit_records",
      },
    ],
  });

  return res.status(200).json({
    success: true,
    data,
    created_at: change.created_at,
    updated_at: change.updated_at,
    created_by: change.change_created_by.ad_logon_name,
    change_status: change.change_status.status_name,
  });
});
exports.createAuditTrail = expressAsyncHandler(async (req, res) => {
  const auditTrail = await AuditTrail.findOne({
    where: { change_id: req.body.change_id },
    order: [["created_at", "DESC"]],
  });
  await AuditTrailRecord.create({
    audit_trail_id: auditTrail.uuid,
    permissions_assignd: req.body.permissions_assignd,
  });
  res.send("done");
});

exports.getAdminAuditRecords = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if ("limit" in query && "page" in query) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  const where = GenericMethods.queryBuilder(query.query, [], {
    "[AdminAuditTrials].[reference_model]": {
      name: "[AdminAuditTrials].[reference_model]",
    },
    "[AdminAuditTrials].[affected_instance]": {
      name: "[AdminAuditTrials].[affected_instance]",
    },
    "[AdminAuditTrials].[type]": {
      name: "[AdminAuditTrials].[type]",
    },
    "[AdminAuditTrials].[action]": {
      name: "[AdminAuditTrials].[action]",
    },
    "[AdminAuditTrials].[changes]": {
      name: "[AdminAuditTrials].[changes]",
    },
    "[AdminAuditTrials].[created_by_dn]": {
      name: "[AdminAuditTrials].[created_by_dn]",
    },
    "[AdminAuditTrials].[created_by_email]": {
      name: "[AdminAuditTrials].[created_by_email]",
    },
  });

  console.log(where, query);

  if (query.startDate && query.endDate) {
    where["created_at"] = {
      [Op.between]: [
        moment(new Date(query.startDate)).format("YYYY-MM-DD"),
        moment(new Date(query.endDate)).add(1, "day").format("YYYY-MM-DD"),
      ],
    };
  }

  if (query.startDate && !query.endDate) {
    where["created_at"] = {
      [Op.gte]: moment(new Date(query.startDate)).format("YYYY-MM-DD"),
    };
  }

  if (!query.startDate && query.endDate) {
    where["created_at"] = {
      [Op.lte]: moment(new Date(query.endDate)).format("YYYY-MM-DD"),
    };
  }

  const data = await AdminAuditTrials.findAndCountAll({
    order: [["created_at", "DESC"]],
    logging: true,
    ...query,
    where: where,
    distinct: true,
    include: [
      {
        model: AdminAuditTrialFields,
        as: "audit_trail_fields",
        on: literal(
          "[AdminAuditTrials].[reference_model] = [audit_trail_fields].[reference_model]"
        ),
      },
    ],
  });

  return res.status(200).json({
    success: true,
    data,
  });
});
