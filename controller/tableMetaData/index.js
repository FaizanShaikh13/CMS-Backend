const expressAsyncHandler = require("express-async-handler");
const { TablesMetaData } = require("../../models");

exports.createTableMetaData = expressAsyncHandler(async (req, res) => {
  if (req.body.uuid) {
    await TablesMetaData.update(
      { ...req.body, userId: req.user.uuid },
      {
        where: {
          uuid: req.body.uuid,
        },
      }
    );
    res.json({ success: true, data: req.body });
  } else {
    const tableMetaData = await TablesMetaData.create({
      ...req.body,
      userId: req.user.uuid,
      uuid: undefined,
    });
    res.json({ data: tableMetaData });
  }
});

exports.getTableMetaData = expressAsyncHandler(async (req, res) => {
  const data = await TablesMetaData.findOne({
    where: {
      userId: req.user.uuid,
      tableName: req.params.tableName,
    },
  });
  return res.json({ data });
});
