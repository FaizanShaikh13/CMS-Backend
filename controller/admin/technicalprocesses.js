const expressAsyncHandler = require("express-async-handler");
const {
  TechnicalProcess,
  User,
  BusinessProcess,
  Location,
  ChangeRequests,
  SystemLandscape,
} = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");
//////get all TechnicalProcess///

exports.getAllTechnicalProcess = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  query.include = [
    {
      model: BusinessProcess,
      attributes: [
        ["business_process_name", "label"],
        ["uuid", "value"],
      ],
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
    {
      model: Location,
      as: "tech_process_location",
      attributes: [
        ["location_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: SystemLandscape,
      as: "tech_system_landscape",
      attributes: [
        ["system_landscape", "label"],
        ["uuid", "value"],
      ],
    },
  ];
  query.attributes = {
    exclude: [
      "id",
      "local_business_process_expert",
      "local_technical_expert",
      "t_business_process_id",
      "location",
      "system_landscape",
    ],
  };
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  if (req.params.uuid === "all") {
    return await GenericMethods.GetAllData(
      TechnicalProcess,
      { ...query, 
        // group: ["technical_process_name", "[TechnicalProcess].[uuid]"] 
      },
      res,
      [["technical_process_name", "asc"]]
    );
  } else {
    return await GenericMethods.GetAllData(
      TechnicalProcess,
      { ...query, where: { t_business_process_id: req.params.uuid } },
      res
    );
  }
});
exports.getAllTechnicalProcessForFilter = expressAsyncHandler(
  async (req, res) => {
    return await GenericMethods.GetAllData(
      TechnicalProcess,
      {
        attributes: ["technical_process_name"],
        group: ["technical_process_name"],
      },
      res,
      [["technical_process_name", "asc"]]
    );
  }
);

//////create TechnicalProcess////

exports.createTechnicalProcess = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;

  await TechnicalProcess.create(
    {
      ...req.body,
      unique_id: req.body.technical_process_name + req.body.location,
    },
    { user: req.user }
  );
  return res.status(201).json({
    success: true,
    msg: "Technical Process Created Sucessfully",
  });
  // return await GenericMethods.CreateData(TechnicalProcess, req, res, msg);
});

////////////////////

exports.SameTechnicalProcess = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  query.include = [
    {
      model: BusinessProcess,
      attributes: [
        ["business_process_name", "label"],
        ["uuid", "value"],
      ],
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
    {
      model: Location,
      as: "tech_process_location",
      attributes: [
        ["location_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: SystemLandscape,
      as: "tech_system_landscape",
      attributes: [
        ["system_landscape", "label"],
        ["uuid", "value"],
      ],
    },
  ];

  query.limit = parseInt(query.limit, 10) || 10;
  query.page = parseInt(query.page, 10) + 1 || 1;
  query.offset = query.limit * (query.page - 1);
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  req.body.created_by = req.user.uuid;

  const technicalProcess = await TechnicalProcess.findAndCountAll({
    ...query,
    where: {
      t_business_process_id: req.body.t_business_process_id,
      technical_process_name: req.body.technical_process_name,
      location: req.body.location,
    },
    attributes: [
      ["technical_process_name", "label"],
      ["uuid", "value"],
    ],
  });
  return res.status(201).json({
    success: true,
    // msg: "Technical Process created successfully",
    data: technicalProcess,
  });
  // const msg = "Technical Process created successfully";
  // return await GenericMethods.CreateData(TechnicalProcess, req, res, msg);
});

/////update technicalProcess////

exports.updateTechnicalProcess = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  if (!uuid) {
    return res.status(400).json({
      success: false,
      msg: "Please provide id of technical process to update",
    });
  }
  let technicalProcess = await TechnicalProcess.findOne({
    where: {
      uuid,
    },
  });
  if (!technicalProcess) {
    return res.status(404).json({
      success: false,
      msg: `There is no Technical Process with id :- ${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  Object.keys(req.body).forEach((key) => {
    technicalProcess[key] = req.body[key];
  });
  await technicalProcess.update({ ...req.body }, { user: req.user });
  return res.status(202).json({
    success: true,
    msg: "Technical Process updated successfully",
  });
});

////delete technicalProcess/////

exports.deleteTechnicalProcess = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const technicalProcess = await TechnicalProcess.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ChangeRequests,
        as: "technical_process",
        attributes: ["request_code"],
      },
    ],
  });

  if (!technicalProcess) {
    return res.status(401).json({
      success: false,
      msg: `There is no Technical Process with uuid:${uuid}`,
    });
  }
  if (technicalProcess.technical_process.length >= 1) {
    return await getCsvOfConflicts(
      technicalProcess.technical_process,
      "Technical Process Conflict",
      "request_code",
      "Request Code",
      res,
      "The Technical process you are trying to delete is assigned to some Change. Please first remove it and delete."
    );
  }

  await technicalProcess.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Technical Process deleted successfully ",
  });
});
