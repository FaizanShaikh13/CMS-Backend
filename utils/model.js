const { Model } = require("sequelize");
const { applyAuditTrail } = require("./aditTrails");

class BaseModel extends Model {
  constructor(...args) {
    super(args);
  }
}
BaseModel.afterCreate(async (instance, others) => {
  await genrateAuditTrail({
    modelName: this.name,
    tableName: "t_business_process",
    action: "Created",
    instance: instance,
    fieldsToExclude,
    joinsFields,
    others,
    sequelize,
  });
});

BaseModel.afterUpdate(async (instance, others) => {
  await genrateAuditTrail({
    modelName: this.name,
    tableName: "t_business_process",
    action: "Updated",
    instance: instance,
    fieldsToExclude,
    joinsFields,
    others,
    sequelize,
  });
});

module.exports = { BaseModel };
