const { Op } = require("sequelize/dist");
const {
  User,
  Statuses,
  ChangeRequests,
  ReplaceUser,
  sequelize,
  BusinessProcess,
  TechnicalProcess,
  AdminAuditTrials,
} = require("../models");
const EAH = require("express-async-handler");
const { managePermissions } = require("./delegateUser");

let fieldsToUpdateInCR = [
  "on_behalf_of_user_id",
  "process_expert_user_id",
  "it_reponsible_user_id",
  "created_by",
  "next_action_user",
];

let fieldsToUpdateInBuisnessProcess = [
  "global_business_process_expert",
  "global_technical_expert",
];
let fieldsToUpdateInTechnicalProcess = [
  "local_business_process_expert",
  "local_technical_expert",
];

exports.replaceUser = EAH(async (req, res) => {
  const user = await User.findOne({
    where: {
      uuid: req.body.replace_from,
    },
  });
  const toUser = await User.findOne({
    where: {
      uuid: req.body.replace_to,
    },
  });
  await sequelize.authenticate();
  const transaction = await sequelize.transaction();

  try {
    await user.update(
      {
        active: false,
      },
      { user: req.user, transaction }
    );

    const closedCr = await Statuses.findOne({
      where: {
        order: 15,
      },
    });

    for (const field of fieldsToUpdateInCR) {
      await ChangeRequests.update(
        {
          [field]: toUser.uuid,
        },
        {
          where: {
            [field]: user.uuid,
            active: true,
            is_rejected: false,
            t_status_id: {
              [Op.ne]: closedCr.uuid,
            },
          },
          transaction,
        }
      );
    }
    for (const field of fieldsToUpdateInBuisnessProcess) {
      await BusinessProcess.update(
        {
          [field]: toUser.uuid,
        },
        {
          where: {
            [field]: user.uuid,
          },
          transaction,
        }
      );
    }
    for (const field of fieldsToUpdateInTechnicalProcess) {
      await TechnicalProcess.update(
        {
          [field]: toUser.uuid,
        },
        {
          where: {
            [field]: user.uuid,
          },
          transaction,
        }
      );
    }

    const data = await ReplaceUser.create(
      {
        from_user_id: req.body.replace_from,
        to_user_id: req.body.replace_to,
      },
      { transaction }
    );

    await transaction.commit();
    let auditObj = {
      before: { from_user_id: "-", to_user_id: "-" },
      after: {
        from_user_id: user.ad_logon_name,
        to_user_id: toUser.ad_logon_name,
      },
    };
    await AdminAuditTrials.create({
      reference_model: "ReplaceUser",
      reference_table: "t_replace_user",
      reference_id: data.dataValues.id,
      changes: JSON.stringify(auditObj),
      type: "data",
      action: "Created",
      created_by_dn: req.user.ad_logon_name,
      created_by_email: req.user.email,
    });

    await managePermissions({
      delegate_from: req.body.replace_from,
      delegate_to: req.body.replace_to,
      role: "add",
      isReplace: true,
    });

    return res.json({
      success: true,
      msg: "User replaced successfully",
    });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

exports.getReplacements = EAH(async (req, res) => {
  const data = await ReplaceUser.findAndCountAll({
    distinct: true,
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "replacedFrom" },
      { model: User, attributes: ["ad_logon_name"], as: "replacedTo" },
    ],
    order: [["created_at", "DESC"]]
  });
  return res.json({ data: data.rows, total: data.count });
});
