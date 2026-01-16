const expressAsyncHandler = require("express-async-handler");
const {
  BusinessProcess,
  User,
  ChangeRequests,
  TechnicalProcess,
  Location,
  BusinessProcessGroups,
  BusinessProcessTypes,
  BuisnessProcessRole,
} = require("../../models");
const { getIsInUse } = require("../authController");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");
const { Op } = require("sequelize");

// get all business process///

exports.getBusinessProcess = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }

  query.include = [
    {
      model: BuisnessProcessRole,
      as: "fk_business_process_role_id",
      attributes: [
        ["role_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: User,
      as: "global_business_process_expert_user",
      attributes: [
        ["ad_logon_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: User,
      as: "global_technical_expert_user",
      attributes: [
        ["ad_logon_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: BusinessProcessGroups,
      as: "business_process_group",
      attributes: [
        ["group_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: TechnicalProcess,
      as: "technical_processs",
      attributes: [
        ["technical_process_name", "label"],
        ["uuid", "value"],
        "validated",
      ],
      include: [
        {
          model: Location,
          as: "tech_process_location",
          attributes: [
            ["location_name", "label"],
            ["uuid", "value"],
          ],
        },
        {
          model: User,
          as: "local_technical_expert_user",
          attributes: [
            ["ad_logon_name", "label"],
            ["uuid", "value"],
          ],
        },
        {
          model: User,
          as: "local_business_process_expert_user",
          attributes: [
            ["ad_logon_name", "label"],
            ["uuid", "value"],
          ],
        },
      ],
    },
  ];

  return await GenericMethods.GetAllData(BusinessProcess, query, res, [
    ["business_process_name", "asc"],
  ]);
});

// create business process///

exports.createBusinessProcess = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found !`,
    });
  }
  req.body.created_by = req.user.uuid;
  const msg = "Business Process created successfully";
  return await GenericMethods.CreateData(BusinessProcess, req, res, msg);
});

//////update business processs///

exports.updateBusinessProcess = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const businessprocess = await BusinessProcess.findOne({
    where: {
      uuid,
    },
  });
  if (!businessprocess) {
    return res.status(404).json({
      success: false,
      msg: `There is no business process with uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found !`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "Business process updated successfully";
  return await GenericMethods.UpdateData(
    BusinessProcess,
    req,
    {
      where: {
        uuid,
      },
    },
    res,
    msg
  );
});

///delete businesss//////

exports.deleteBusinessProcess = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const businessprocess = await BusinessProcess.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: TechnicalProcess,
        as: "technical_processs",
        attributes: ["technical_process_name"],
      },
      {
        model: ChangeRequests,
        as: "business_process",
        attributes: ["request_code"],
      },
    ],
  });

  if (!businessprocess) {
    return res.status(401).json({
      success: false,
      msg: `There is no business process with uuid:${uuid}`,
    });
  }
  if (businessprocess.technical_processs.length >= 1) {
    return await getCsvOfConflicts(
      businessprocess.technical_processs,
      "Business Process Conflicts",
      "technical_process_name",
      "Technical Process Name   ",
      res,
      "The Business Process you are trying to delete is assigned to some Technical Process. Please first remove it and delete."
    );
  }
  if (businessprocess.business_process.length >= 1) {
    return await getCsvOfConflicts(
      businessprocess.business_process,
      "Business Process Conflicts",
      "request_code",
      "Request Code",
      res,
      "The Business Process you are trying to delete is assigned to some Change. Please first remove it and delete."
    );
  }
  await businessprocess.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Business process deleted successfully",
  });
});

exports.getBusinessProcessForCR = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    BusinessProcess,
    {
      where: {
        active: true,
        [Op.or]: {
          "$[business_process_group.users.uuid]$": {
            [Op.in]: [req.user.uuid],
          },
          "business_process_group_id": null,
        },
      },
      include: [
        {
          model: User,
          as: "global_business_process_expert_user",
          attributes: [
            ["ad_logon_name", "label"],
            ["uuid", "value"],
          ],
        },
        {
          model: User,
          as: "global_technical_expert_user",
          attributes: [
            ["ad_logon_name", "label"],
            ["uuid", "value"],
          ],
        },
        {
          model: TechnicalProcess,
          as: "technical_processs",
          attributes: [
            ["technical_process_name", "label"],
            ["uuid", "value"],
            "validated",
          ],
          include: [
            {
              model: Location,
              as: "tech_process_location",
              attributes: [
                ["location_name", "label"],
                ["uuid", "value"],
              ],
            },
            {
              model: User,
              as: "local_technical_expert_user",
              attributes: [
                ["ad_logon_name", "label"],
                ["uuid", "value"],
              ],
            },
            {
              model: User,
              as: "local_business_process_expert_user",
              attributes: [
                ["ad_logon_name", "label"],
                ["uuid", "value"],
              ],
            },
          ],
        },
        {
          model: BusinessProcessGroups,
          as: "business_process_group",
          attributes: [
            ["group_name", "label"],
            ["uuid", "value"],
          ],
          include: {
            model: User,
            as: "users",
            through: { attributes: [] },
            attributes: [
              ["ad_logon_name", "label"],
              ["uuid", "value"],
            ],
          },
        },
      ],
    },
    res,
    [
      ["business_process_name", "ASC"],
      [
        { model: TechnicalProcess, as: "technical_processs" },
        "technical_process_name",
        "ASC",
      ],
      [
        { model: TechnicalProcess, as: "technical_processs" },
        { model: Location, as: "tech_process_location" },
        "location_name",
        "asc",
      ],
    ]
  );
});

exports.getBusinessProcessTypes = expressAsyncHandler((req, res) => {
  return GenericMethods.GetAllData(BusinessProcessTypes, {}, res);
});

exports.updateBusinessProcessType = expressAsyncHandler((req, res) => {
  return GenericMethods.UpdateData(
    BusinessProcessTypes,
    req,
    {
      where: {
        uuid: req.params.uuid,
      },
    },
    res
  );
});
