const expressAsyncHandler = require("express-async-handler");
const { Statuses, SystemHelpText } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

let systemHelpTexts = [
  {
    order: 6,
    tooltip_area: "Document Update",
    stage_id: "",
    short_description: "",
  },
  {
    order: 6,
    tooltip_area: "Training",
    stage_id: "",
    short_description: "",
  },
  {
    order: 6,
    tooltip_area: "Authorization Change",
    stage_id: "",
    short_description: "",
  },
  {
    order: 7,
    tooltip_area: "Testing Done Successfully",
    stage_id: "",
    short_description: "",
  },
  {
    order: 9,
    tooltip_area: "Process/System Documentation Updated",
    stage_id: "",
    short_description: "",
  },
  {
    order: 10,
    tooltip_area: "Required Training Provided",
    stage_id: "",
    short_description: "",
  },
  {
    order: 8,
    tooltip_area:
      "Testing, Incl. Negative Testing and Documented Done Successfully",
    stage_id: "",
    short_description: "",
  },
];

/////Get System Help Text

exports.getAllSystemHelpText = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    SystemHelpText,
    {
      where: { active: true },
      include: [{ model: Statuses, as: "stage" }],
    },
    res
  );
});

//////Create System Help Text//

exports.createSystemHelpText = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  let statuses = {};
  for (const helpText of systemHelpTexts) {
    if (!statuses[helpText.order]) {
      let status = await Statuses.findOne({ where: { order: helpText.order } });
      statuses[status.order] = status;
    }

    await SystemHelpText.create({
      ...helpText,
      tooltip_area: helpText.tooltip_area,
      stage_id: statuses[helpText.order].uuid,
      created_by: req.user.uuid,
    });
  }

  const msg = "System help text created successfully";
  return res.status(201).json({
    success: true,
    msg,
  });
});

/////Update Stsyem help text/////

exports.updateSystemHelpText = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const status = await SystemHelpText.findOne({
    where: {
      uuid,
    },
  });
  if (!status) {
    return res.status(404).json({
      success: false,
      msg: `There is no System Help Text for uuid:${uuid}!`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "System Help Text updated successfully";
  return await GenericMethods.UpdateData(
    SystemHelpText,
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

exports.updateSystemHelpText = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const status = await SystemHelpText.findOne({
    where: {
      uuid,
    },
  });
  if (!status) {
    return res.status(404).json({
      success: false,
      msg: `There is no System Help Text for uuid:${uuid}!`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "System Help Text updated successfully";
  return await GenericMethods.UpdateData(
    SystemHelpText,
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

exports.getSystemHelpTextsByOrder = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    SystemHelpText,
    {
      where: { active: true },
    },
    res
  );
});
