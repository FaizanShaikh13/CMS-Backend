const expressAsyncHandler = require("express-async-handler");
const { ValidationAreas, User, ConfigurationItems } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");

//////get all validations///

exports.getAllValidations = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    ValidationAreas,
    {
      where: { active: true },
    },
    res
  );
});

//////create validations////

exports.createValidations = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Validation created successfully";
  return await GenericMethods.CreateData(ValidationAreas, req, res, msg);
});

/////update validation////

exports.updateValidations = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const validation = await ValidationAreas.findOne({
    where: {
      uuid,
    },
  });
  if (!validation) {
    return res.status(404).json({
      success: false,
      msg: `There is no validation area for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "Validation area updated successfully";
  return await GenericMethods.UpdateData(
    ValidationAreas,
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

////delete validation/////

exports.deleteValidations = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const validation = await ValidationAreas.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ConfigurationItems,
        as: "validation_of_config",
        attributes: ["configuration_item_name"],
      },
    ],
  });

  if (!validation) {
    return res.status(401).json({
      success: false,
      msg: `There is no validation area with uuid:${uuid}`,
    });
  }

  if (validation.validation_of_config.length >= 1) {
    return await getCsvOfConflicts(
      validation.validation_of_config,
      "Config Validation Conflicts",
      "configuration_item_name",
      "Configuration Item Name ",
      res,
      "The Validation you are trying to delete is assigned to some Configuration. Please first remove it and delete."
    );
  }

  await validation.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Validatin area deleted successfully ",
  });
});
