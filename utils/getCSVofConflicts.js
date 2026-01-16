const createCsvWriter = require("csv-writer").createObjectCsvWriter;

exports.getCsvOfConflicts = async (
  data,
  fileName,
  targetField,
  title,
  res,
  msg
) => {
  const csvWriter = createCsvWriter({
    path: `./public/csvs/${fileName}.csv`,
    header: [{ id: targetField, title }],
  });

  await csvWriter.writeRecords(data);
  return res.status(400).json({
    success: false,
    csvFile: `/csvs/${fileName}.csv`,
    msg: `${msg} The count of such change request(s) is ${data.length}. Refer downloaded files for more details`,
  });
};
