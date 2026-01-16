const expressAsyncHandler = require("express-async-handler");
const GenericMethods = require("../../middlewares/GenericMethods");
const { BuisnessProcessRole } = require("../../models");
const { Op, literal } = require("sequelize/dist");
const include = [];

/////Get BuisnessProcessRole ////
exports.getAllBuisnessProcesRole = expressAsyncHandler(async (req, res) => {
  console.log("jijajdaiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii")
  return await GenericMethods.GetAllData(
    BuisnessProcessRole,
    {
      include,
    },
    res
  );
});
