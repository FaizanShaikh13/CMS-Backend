const expressAsyncHandler = require("express-async-handler");
const { Vendors, User, ConfigurationItems } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");

///////Get Vendors////

exports.getAllVendors = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    Vendors,
    {
      where: { active: true },
    },
    res
  );
});

/////Create vendor///

exports.createVendors = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Vendor created successfully";
  return await GenericMethods.CreateData(Vendors, req, res, msg);
});

///////Update vendors///

exports.updateVendor = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const vendor = await Vendors.findOne({
    where: {
      uuid,
    },
  });
  if (!vendor) {
    return res.status(404).json({
      success: false,
      msg: `There is no vendor for uuid:${uuid}`,
    });
  }
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "Vendor updated successfully";
  return await GenericMethods.UpdateData(
    Vendors,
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

////delete vendors//

exports.deleteVendor = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const vendor = await Vendors.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ConfigurationItems,
        as: "vendor_of_config",
        attributes: ["configuration_item_name"],
      },
    ],
  });

  if (!vendor) {
    return res.status(401).json({
      success: false,
      msg: `There is no vendor with uuid:${uuid}`,
    });
  }

  if (vendor.vendor_of_config.length >= 1) {
    return await getCsvOfConflicts(
      vendor.vendor_of_config,
      "Config Vendor Conflicts",
      "configuration_item_name",
      "Configuration Item Name ",
      res,
      "The Vendor you are trying to delete is assigned to some Configuration. Please first remove it and delete."
    );
  }
  await vendor.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Vendor deleted successfully ",
  });
});
