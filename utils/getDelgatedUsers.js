const { Op } = require("sequelize/dist");
const { DelegateUser, User } = require("../models");

const getDelgatedUsers = async (emails) => {
  let where = {};

  if (Array.isArray(emails)) {
    where.email = {
      [Op.in]: emails,
    };
  } else {
    where.email = emails;
  }
  const delegatedUsers = await DelegateUser.findAll({
    where: {
      active: true,
    },
    include: [
      {
        model: User,
        where,
        as: "delegatedFrom",
        attributes: ["email"],
      },
      {
        model: User,
        as: "delegatedTo",
        attributes: ["email", ["ad_logon_name", "label"]],
      },
    ],
  });

  let cc = [];
  let ccLabel = [];

  if (delegatedUsers && delegatedUsers.length) {
    for (const user of delegatedUsers) {
      cc.push(user.delegatedTo.dataValues.email);
      ccLabel.push(user.delegatedTo.dataValues.label);
    }
  }

  return { cc, ccLabel };
};

module.exports = {
  getDelgatedUsers,
};
