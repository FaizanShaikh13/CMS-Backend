const expressAsyncHandler = require("express-async-handler");
const GenericMethods = require("../../middlewares/GenericMethods");
const {
  FunctionalSpecificationStatus,
  ChangeRequests,
} = require("../../models");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");

exports.getAllFunctionalSpecificationStatus = expressAsyncHandler(
  async (req, res) => {
    const query = req.query;
    if (query.limit) {
      query.limit = parseInt(query.limit, 10) || 10;
      query.page = parseInt(query.page, 10) + 1 || 1;
      query.offset = query.limit * (query.page - 1);
    }
    query.where = {
      active: true,
    };
    return await GenericMethods.GetAllData(
      FunctionalSpecificationStatus,
      query,
      res,
      [["functional_specification_status", "ASC"]]
    );
  }
);
/////create development status///
exports.createFunctionalSpecificationStatus = expressAsyncHandler(
  async (req, res) => {
    if (!req.user) {
      return res.status(404).json({
        success: false,
        msg: `user not found!`,
      });
    }
    req.body.created_by = req.user.uuid;

    await FunctionalSpecificationStatus.create(req.body, { user: req.user });
    return res.status(201).json({
      success: true,
      msg: "Status created successfully",
    });

    //   const msg = "Status created successfully";
    //   return await GenericMethods.CreateData(FunctionalSpecificationStatus, req, res, msg);
  }
);
/////update development status /////
exports.updateFunctionalSpecificationStatus = expressAsyncHandler(
  async (req, res) => {
    const { uuid } = req.params;
    const functionalspecificationstatus =
      await FunctionalSpecificationStatus.findOne({
        where: {
          uuid,
        },
      });
    if (!functionalspecificationstatus) {
      return res.status(404).json({
        success: false,
        msg: `There is no status for uuid:${uuid}`,
      });
    }

    if (!req.user) {
      return res.status(404).json({
        success: false,
        msg: `user not found!`,
      });
    }
    req.body.updated_by = req.user.uuid;
    // functionalspecificationstatus.functional_specification_status =
    req.body.functional_specification_status;
    await functionalspecificationstatus.update(req.body, { user: req.user });
    return res.status(202).json({
      success: true,
      msg: "Status updated successfully",
    });
  }
);
//////Delete Location////

exports.deleteFunctionalSpecificationStatus = expressAsyncHandler(
  async (req, res) => {
    const { uuid } = req.params;

    const functionalspecificationstatus =
      await FunctionalSpecificationStatus.findOne({
        where: {
          uuid,
        },
        include: [
          {
            model: ChangeRequests,
            as: "functionalChanges",
            attributes: ["request_code"],
          },
        ],
      });

    if (functionalspecificationstatus.functionalChanges.length >= 1) {
      return await getCsvOfConflicts(
        functionalspecificationstatus.functionalChanges,
        "Functional Specification Status Conflict",
        "request_code",
        "Request Code",
        res,
        "The Functional Specification Status you are trying to delete is assigned to some Change. Please first remove it and delete."
      );
    }

    await functionalspecificationstatus.destroy({ user: req.user });
    return res.status(204).json({
      success: true,
      msg: "Status deleted successfully ",
    });
  }
);
