let valueGetter = (value) => {
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  } else if (!value) {
    return "-";
  }
  return value;
};

const UpdateAuditTrail = async ({
  fieldsToExclude,
  instance,
  joinsFields,
  sequelize,
}) => {
  var auditObj = {};
  auditObj.before = {};
  auditObj.after = {};
  for (const field of instance._changed) {
    if (!fieldsToExclude.includes(field)) {
      if (Object.keys(joinsFields).includes(field)) {
        let joinObj = joinsFields[field];

        if (joinObj.isManyToMany) {
          const data = await sequelize.models[joinObj.model].findAll({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });

          let dataObj = {};
          for (const item of data) {
            dataObj[item[joinObj.whereField]] = item[joinObj.dispalyField];
          }
          auditObj.after[field] = instance.dataValues[field]
            ? instance.dataValues[field]
                .split(",")
                .map((item) => dataObj[item])
                .join(", ")
            : "-";
          auditObj.before[field] = instance._previousDataValues[field]
            ? instance._previousDataValues[field]
                .split(",")
                .map((item) => dataObj[item])
                .join(", ")
            : "-";
        } else {
          const data = await sequelize.models[joinObj.model].findAll({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });

          const before = data.find(
            (item) =>
              item[joinObj.whereField] === instance._previousDataValues[field]
          );
          const after = data.find(
            (item) => item[joinObj.whereField] === instance.dataValues[field]
          );

          auditObj.after[field] = after
            ? after.dataValues[joinObj.dispalyField] || ""
            : "-";
          auditObj.before[field] = before
            ? before.dataValues[joinObj.dispalyField] || ""
            : "-";
        }
      } else {
        auditObj.after[field] = valueGetter(instance.dataValues[field]);
        auditObj.before[field] = valueGetter(
          instance._previousDataValues[field]
        );
      }
    }
  }

  return auditObj;
};

const CreateAuditTrail = async ({
  fieldsToExclude,
  instance,
  joinsFields,
  sequelize,
}) => {
  var auditObj = {};
  auditObj.before = {};
  auditObj.after = {};

  for (const field of instance._changed) {
    if (!fieldsToExclude.includes(field)) {
      if (Object.keys(joinsFields).includes(field)) {
        let joinObj = joinsFields[field];
        if (joinObj.isManyToMany) {
          const data = await sequelize.models[joinObj.model].findAll({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });

          let dataObj = {};
          for (const item of data) {
            dataObj[item[joinObj.whereField]] = item[joinObj.dispalyField];
          }

          auditObj.after[field] = instance.dataValues[field]
            ? instance.dataValues[field]
                .split(",")
                .map((item) => dataObj[item])
                .join(", ")
            : "-";
          auditObj.before[field] = "-";
        } else {
          const data = await sequelize.models[joinObj.model].findOne({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });
          auditObj.after[field] = instance.dataValues[field]
            ? data.dataValues[joinObj.dispalyField]
            : "-";

          auditObj.before[field] = "-";
        }
      } else {
        auditObj.after[field] = valueGetter(instance.dataValues[field]);
        auditObj.before[field] = "-";
      }
    }
  }

  return auditObj;
};

const DeletedAuditTrail = async ({
  fieldsToExclude,
  instance,
  joinsFields,
  sequelize,
}) => {
  var auditObj = {};
  auditObj.before = {};
  auditObj.after = {};
  console.log(instance);
  for (const field of instance._options.attributes) {
    if (!fieldsToExclude.includes(field)) {
      if (Object.keys(joinsFields).includes(field)) {
        let joinObj = joinsFields[field];
        if (joinObj.isManyToMany) {
          const data = await sequelize.models[joinObj.model].findAll({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });

          let dataObj = {};
          for (const item of data) {
            dataObj[item[joinObj.whereField]] = item[joinObj.dispalyField];
          }

          auditObj.after[field] = "-";
          auditObj.before[field] = instance.dataValues[field]
            ? instance.dataValues[field]
                .split(",")
                .map((item) => dataObj[item])
                .join(", ")
            : "-";
        } else {
          const data = await sequelize.models[joinObj.model].findOne({
            where: {
              [joinObj.whereField]: joinObj.whereValuesGetter(instance),
            },
          });
          auditObj.after[field] = "-";

          auditObj.before[field] = instance.dataValues[field]
            ? data.dataValues[joinObj.dispalyField]
            : "-";
        }
      } else {
        auditObj.after[field] = "-";
        auditObj.before[field] = valueGetter(instance.dataValues[field]);
      }
    }
  }
  console.log(auditObj);
  return auditObj;
};
exports.genrateAuditTrail = async ({
  modelName,
  tableName,
  fieldsToExclude,
  instance,
  others,
  joinsFields,
  action,
  sequelize,
  affectedInstanceField,
}) => {
  let auditObj = {};

  if (action === "Updated") {
    auditObj = await UpdateAuditTrail({
      fieldsToExclude,
      instance,
      joinsFields,
      sequelize,
    });
  } else if (action === "Created") {
    auditObj = await CreateAuditTrail({
      fieldsToExclude,
      instance,
      joinsFields,
      sequelize,
    });
  } else if (action === "Deleted") {
    auditObj = await DeletedAuditTrail({
      fieldsToExclude,
      instance,
      joinsFields,
      sequelize,
    });
  }

  await sequelize.models.AdminAuditTrials.create({
    reference_model: modelName,
    reference_table: tableName,
    affected_instance: instance.dataValues[affectedInstanceField],
    reference_id: instance.dataValues.id,
    reference_id: instance.dataValues.id,
    changes: JSON.stringify(auditObj),
    type: "data",
    action: action,
    created_by_dn: others?.user?.ad_logon_name,
    created_by_email: others?.user?.email,
  });
};

exports.applyAuditTrail = (model) => {
  model.afterCreate(async (instance, others) => {
    await this.genrateAuditTrail({
      modelName: model.name,
      tableName: model.tableName,
      action: "Created",
      instance: instance,
      fieldsToExclude: model.fieldsToExclude,
      joinsFields: model.joinsFields,
      affectedInstanceField: model.affectedInstanceField,
      others,
      sequelize: model.sequelize,
    });
  });

  model.afterUpdate(async (instance, others) => {
    await this.genrateAuditTrail({
      modelName: model.name,
      tableName: model.tableName,
      action: "Updated",
      instance: instance,
      fieldsToExclude: model.fieldsToExclude,
      affectedInstanceField: model.affectedInstanceField,
      joinsFields: model.joinsFields,
      others,
      sequelize: model.sequelize,
    });
  });

  model.afterDestroy(async (instance, others) => {
    await this.genrateAuditTrail({
      modelName: model.name,
      tableName: model.tableName,
      action: "Deleted",
      instance: instance,
      fieldsToExclude: model.fieldsToExclude,
      affectedInstanceField: model.affectedInstanceField,
      joinsFields: model.joinsFields,
      others,
      sequelize: model.sequelize,
    });
  });
};
