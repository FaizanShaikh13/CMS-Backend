const { Op, literal } = require("sequelize");
const resetFolder = require("../controller/Sharepoint/resetFolders");

class GenericMethods {
  static async GetAllData(model, query, res, order) {
    const data = await model.findAndCountAll({
      ...query,
      distinct: true,
      order: order && order.length ? order : [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      data: data.rows,
      total: Array.isArray(data.count) ? data.count.length : data.count,
    });
  }
  static async GetSingleData(model, query) {
    return await model.findOne({
      ...query,
      order: [["created_at", "DESC"]],
    });
  }
  static async CreateData(model, req, res, msg) {
    await model.create(
      {
        ...req.body,
      },
      { user: req.user }
    );
    return res.status(201).json({
      success: true,
      msg,
    });
  }
  static async UpdateData(model, req, query, res, msg) {
    const instance = await model.findOne({ ...query });
    await instance.update(req.body, { user: req.user });
    return res.status(202).json({
      success: true,
      msg,
    });
  }
  static async DeleteData(model, query, res, msg) {
    await model.destroy({
      ...query,
    });
    return res.status(204).json({
      success: true,
      msg,
    });
  }

  static queryBuilder(text, filters, columns) {
    let obj = {};
    if (text) {
      let term = `%${text.replace(/-/g, " ")}%`;
      obj = {
        [Op.or]: {},
      };

      for (const column of Object.values(columns)) {
        obj[Op.or][column.name] = literal(
          `LOWER(${column.name}) LIKE LOWER(N'${term}') OR LOWER(${column.name}) LIKE LOWER(N'%${text}%')`
        );
      }
    }
    if (filters && filters.length) {
      if (!obj[Op.and]) {
        obj = {
          [Op.and]: {},
        };
      }
      for (let filter of filters) {
        filter = JSON.parse(filter);
        if (columns[filter.column]) {
          if (columns[filter.column]?.type === "datetime") {
            obj[Op.and][columns[filter.column].name] = literal(
              `(CONVERT(date, ${columns[filter.column].name}) ${
                filter.operator
              } CONVERT(date, '${filter.value}'))`
            );
            continue;
          }

          filter.value = Array.isArray(filter.value)
            ? filter.value.map((item) => item.replace("'", `''`))
            : filter.value.replace("'", `''`);

          if (filter.operator === "contains") {
            if (Array.isArray(filter.value)) {
              if (filter.value.length) {
                let values = [];
                for (const value of filter.value) {
                  values.push(`'${value}'`);
                }
                obj[Op.and][`${columns[filter.column].name}`] = literal(
                  `(${columns[filter.column].name} in (${values.join(",")}))`
                );
              }
            } else {
              obj[Op.and][`${columns[filter.column].name}`] = literal(
                `(LOWER(${columns[filter.column].name}) LIKE LOWER(N'%${
                  filter.value
                }%'))`
              );
            }
          } else {
            obj[Op.and][`${columns[filter.column].name}`] = literal(
              `${columns[filter.column].name} ${filter.operator} '${
                filter.value
              }'`
            );
          }
        }
      }
    }
    return obj;
  }
}

module.exports = GenericMethods;
