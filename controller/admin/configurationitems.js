////Get All Configuration Items///

const { query } = require("express");
const expressAsyncHandler = require("express-async-handler");
const {
  ConfigurationItems,
  ChangeRequests,
  ValidationAreas,
  Vendors,
} = require("../../models");
const { getIsInUse } = require("../authController");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");

exports.getAllConfigurationItems = async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  query.where = {
    active: true,
  };
  query.include = [
    {
      model: ValidationAreas,
      as: "config_validation",
      attributes: [
        ["validation_area", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: Vendors,
      as: "config_vendor",
      attributes: [
        ["vendor_name", "label"],
        ["uuid", "value"],
      ],
    },
  ];
  return await GenericMethods.GetAllData(ConfigurationItems, query, res, [
    ["configuration_item_name", "ASC"],
  ]);
};

///////Create Configuration//////

exports.createConfigurationItems = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Configuration Items created successfully";
  return await GenericMethods.CreateData(ConfigurationItems, req, res, msg);
});

//////Update Configuration////

exports.updateConfigurationItems = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const configurationitems = await ConfigurationItems.findOne({
    where: {
      uuid,
    },
  });
  if (!configurationitems) {
    return res.status(404).json({
      success: false,
      msg: `There is no Configuration Items area for uuid:${uuid}`,
    });
  }
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  req.body.updated_by = req.user.uuid;
  const msg = "Configuration Items updated successfully";
  return await GenericMethods.UpdateData(
    ConfigurationItems,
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

////Delete configuration items

exports.deleteConfigurationItems = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const configurationitems = await ConfigurationItems.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ChangeRequests,
        as: "configuration_item",
        attributes: ["request_code"],
      },
    ],
  });

  if (!configurationitems) {
    return res.status(401).json({
      success: false,
      msg: `There is no Configuration Items with uuid:${uuid}`,
    });
  }
  if (configurationitems.configuration_item.length >= 1) {
    return await getCsvOfConflicts(
      configurationitems.configuration_item,
      "Configuration item Conflict",
      "request_code",
      "Request Code",
      res,
      "The Configuration item you are trying to delete is assigned to some Change. Please first remove it and delete."
    );
  }
  await configurationitems.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Configuration Items deleted successfully",
  });
});
